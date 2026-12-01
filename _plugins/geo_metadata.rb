# frozen_string_literal: true

require 'json'
require 'time'
require 'fileutils'

module GeoMetadata
  # URL for the clean Markdown version of a page or post.
  # Directory-style URLs get an index.md, file-style URLs get a .md suffix.
  def self.mirror_url(url)
    return "#{url}index.md" if url.end_with?('/')

    "#{url}.md"
  end

  # Markdown body for a mirror file, without front matter.
  def self.markdown_source(document)
    content = document.content.to_s
    content = content.gsub(/\{%\s*highlight\s+([A-Za-z0-9_-]+)\s*%\}/) { "```#{$1}" }
    content = content.gsub(/\{%\s*endhighlight\s*%\}/, '```')
    content = content.gsub(/\{%\s*raw\s*%\}/, '')
    content = content.gsub(/\{%\s*endraw\s*%\}/, '')
    # Kramdown attribute lists after images ({: width=".." height=".."}) are noise here.
    content = content.gsub(/(!\[[^\]]*\]\([^)\s]+\))\{:[^}\n]*\}/, '\\1')

    title = document.data['title'].to_s
    title.empty? ? content : "# #{title}\n\n#{content}"
  end

  # Front matter dates can be Date, Time or String ("2026-11-30" in quotes, or a
  # leftover template placeholder). Return a Time, or nil when unparseable.
  def self.to_time(value)
    return nil if value.nil?
    return value if value.is_a?(Time)
    return value.to_time if value.respond_to?(:to_time) && !value.is_a?(String)

    Time.parse(value.to_s)
  rescue ArgumentError, TypeError
    nil
  end

  # updated_date only counts when it is later than the publish date.
  def self.modified_time(document)
    published = to_time(document.data['date'])
    updated = to_time(document.data['updated_date']) || to_time(document.data['last_modified_at'])
    return published if updated.nil?
    return updated if published.nil?

    updated.to_date > published.to_date ? updated : published
  end

  # JSON for an inline <script>: a "</script>" in front matter must not close the tag.
  def self.script_json(data)
    JSON.generate(data).gsub('</', '<\\/')
  end

  # jekyll-seo-tag's JSON-LD block in <head>.
  SEO_JSON_LD = %r{<script type="application/ld\+json">\s*(\{.*?\})\s*</script>}m

  # Fields of seo-tag's block worth keeping when the plugin's block replaces it.
  SEO_MERGE_KEYS = %w[image publisher url mainEntityOfPage].freeze

  # Pages that get the plugin's JSON-LD would otherwise carry two blocks for the
  # same entity (seo-tag's BlogPosting/WebSite and ours, with different authors
  # and dates). Copy the seo-tag fields ours lacks, then drop seo-tag's block.
  def self.absorb_seo_json_ld(output, jsonld)
    head_end = output.index('</head>')
    match = head_end && SEO_JSON_LD.match(output[0...head_end])
    return output unless match

    seo = JSON.parse(match[1])
    SEO_MERGE_KEYS.each { |key| jsonld[key] = seo[key] if jsonld[key].nil? && !seo[key].nil? }
    jsonld['dateModified'] = seo['dateModified'] if jsonld['dateModified'].nil? && seo['dateModified']
    output[0...match.begin(0)] + output[match.end(0)..]
  rescue JSON::ParserError
    output
  end

  # Replace seo-tag's block with the plugin's one, placed just before </head>.
  def self.inject_json_ld(output, jsonld)
    output = absorb_seo_json_ld(output, jsonld)
    tag = "<script type=\"application/ld+json\">#{script_json(jsonld.compact)}</script>"
    output.sub('</head>') { "#{tag}\n</head>" }
  end

  # Tags that differ only in case or punctuation ("AWS"/"aws", "AI agents"/"ai-agents")
  # map to the same /tags/<slug>/ archive and overwrite each other. Rewrite every
  # variant to the most used spelling before jekyll-archives runs (priority :normal).
  class TagNormalizer < Jekyll::Generator
    priority :highest

    def generate(site)
      counts = Hash.new { |h, k| h[k] = Hash.new(0) }
      site.posts.docs.each do |post|
        Array(post.data['tags']).each { |t| counts[Jekyll::Utils.slugify(t.to_s)][t.to_s] += 1 }
      end
      canonical = counts.transform_values { |spellings| spellings.max_by { |name, n| [n, name] }.first }

      site.posts.docs.each do |post|
        next unless post.data['tags'].is_a?(Array)

        post.data['tags'] = post.data['tags'].map { |t| canonical[Jekyll::Utils.slugify(t.to_s)] || t }.uniq
      end
    end
  end

  # Posts with `ai_assisted: true` carry the disclosure inside their content, so
  # feed.xml and the Markdown mirror include it too (post.html no longer adds it).
  # Runs before GeoMetadataEnricher (priority :high), which snapshots the content.
  class AiDisclaimerAppender < Jekyll::Generator
    priority :highest

    def generate(site)
      path = site.in_source_dir('_includes', 'ai-disclaimer.html')
      return unless File.exist?(path)

      disclaimer = File.read(path).strip
      site.posts.docs.each do |post|
        next unless post.data['ai_assisted']
        next if post.content.to_s.include?(disclaimer)

        post.content = "#{post.content.to_s.rstrip}\n\n#{disclaimer}\n"
      end
    end
  end

  # Component A: Pre-calculate GEO metrics for each post
  class GeoMetadataEnricher < Jekyll::Generator
    priority :high

    def generate(site)
      site.posts.docs.each do |post|
        content = post.content.to_s

        # Count fenced code blocks (``` or ~~~)
        code_blocks = content.scan(/^```|^~~~/).length / 2
        code_blocks = [code_blocks, 0].max

        # Word count (strip HTML and code blocks)
        text = content.gsub(/```[\s\S]*?```/m, '').gsub(/<[^>]+>/, '')
        word_count = text.split(/\s+/).reject(&:empty?).length

        # Tech density = word_count * code_blocks (simple heuristic)
        tech_density = word_count * [code_blocks, 1].max

        post.data['geo_code_blocks'] = code_blocks
        post.data['geo_word_count'] = word_count
        post.data['geo_tech_density'] = tech_density
        post.data['geo_markdown_source'] = GeoMetadata.markdown_source(post)

        # Let jekyll-seo-tag and jekyll-sitemap see a real update date.
        modified = GeoMetadata.modified_time(post)
        published = GeoMetadata.to_time(post.data['date'])
        if modified && published && modified.to_date > published.to_date
          post.data['last_modified_at'] ||= modified
        end
      end
    end
  end

  # Component B: Inject supplementary JSON-LD into <head>
  class GeoJsonLdInjector
    def self.process(document, site)
      return unless document.output
      return unless document.output.include?('</head>')
      return unless document.data['layout'] == 'post'
      # Skip hidden posts (projects)
      return if document.data['hidden']

      config = site.config
      url = document.url
      canonical = "#{config['url']}#{url}"

      # Determine @type based on code density
      code_blocks = document.data['geo_code_blocks'] || 0
      schema_type = code_blocks > 2 ? 'TechArticle' : 'Article'

      # Build author
      author = {
        '@type' => 'Person',
        'name' => config['geo_author_name'] || config['name'],
        'url' => config['geo_author_url'] || config['url']
      }
      same_as = config['geo_author_sameAs']
      author['sameAs'] = same_as if same_as && !same_as.empty?

      # Keywords from front-matter keywords or tags
      keywords = document.data['keywords'] || document.data['tags'] || []
      keywords = keywords.map(&:to_s) if keywords.is_a?(Array)

      # About: tech_entities as Thing objects
      about = nil
      entities = document.data['tech_entities']
      if entities && !entities.empty?
        about = entities.map { |e| { '@type' => 'Thing', 'name' => e.to_s } }
      end

      # Build JSON-LD
      jsonld = {
        '@context' => 'https://schema.org',
        '@type' => schema_type,
        # '#article' keeps this node apart from the WebPage that seo-tag's
        # mainEntityOfPage (merged in below) puts at the bare URL.
        '@id' => "#{canonical}#article",
        'headline' => document.data['title'],
        'author' => author,
        'datePublished' => GeoMetadata.to_time(document.data['date'])&.iso8601,
        'dateModified' => GeoMetadata.modified_time(document)&.iso8601,
        'keywords' => keywords.join(', '),
        'isPartOf' => {
          '@type' => 'WebSite',
          'name' => config['name'],
          'url' => config['url']
        }
      }

      jsonld['description'] = document.data['description'] if document.data['description']
      jsonld['about'] = about if about

      # Original research flag
      if document.data['original_research']
        jsonld['creativeWorkStatus'] = 'Original Research'
      end

      document.output = GeoMetadata.inject_json_ld(document.output, jsonld)
    end
  end

  # Component B2: Inject Person/ProfilePage JSON-LD into pages marked with `person: true`.
  class GeoPersonJsonLdInjector
    def self.process(page, site)
      return unless page.output
      return unless page.output.include?('</head>')
      return unless page.data['person']

      config = site.config
      page_url = "#{config['url']}#{page.url}"
      name = config['geo_author_name'] || config.dig('author', 'name')
      bio = config['geo_author_bio'] || config.dig('author', 'bio') || ''
      job_title = config['geo_author_jobTitle']
      works_for = config['geo_author_worksFor']
      same_as = config['geo_author_sameAs'] || []
      expertise = config['geo_expertise'] || []
      author_url = config['geo_author_url'] || page_url

      person = {
        '@type' => 'Person',
        '@id' => "#{author_url.sub(%r{#.*\z}, '')}#person",
        'name' => name,
        'url' => author_url
      }
      person['description'] = bio unless bio.to_s.empty?
      person['sameAs'] = same_as unless same_as.empty?
      person['jobTitle'] = job_title if job_title
      person['worksFor'] = { '@type' => 'Organization', 'name' => works_for } if works_for
      person['knowsAbout'] = expertise unless expertise.empty?

      jsonld = {
        '@context' => 'https://schema.org',
        '@type' => 'ProfilePage',
        '@id' => page_url,
        'url' => page_url,
        'mainEntity' => person
      }

      page.output = GeoMetadata.inject_json_ld(page.output, jsonld)
    end
  end

  # Component C: Generate llms.txt
  class LlmsTxtGenerator < Jekyll::Generator
    priority :low

    def generate(site)
      config = site.config
      author_name = config['geo_author_name'] || config['name']
      author_bio = config['geo_author_bio'] || ''
      expertise = config['geo_expertise'] || []

      # Sort posts by tech_density descending
      posts = site.posts.docs
                  .reject { |p| p.data['hidden'] }
                  .sort_by { |p| -(p.data['geo_tech_density'] || 0) }

      content = []
      content << "# #{author_name}"
      content << ''
      content << "> #{author_bio}" unless author_bio.empty?
      content << ''

      # Project details section
      site_desc = config['description'] || ''
      unless site_desc.empty?
        content << site_desc
        content << ''
      end

      unless expertise.empty?
        content << '## Expertise'
        expertise.each { |e| content << "- #{e}" }
        content << ''
      end

      content << '## Articles'
      content << ''

      posts.each do |post|
        title = post.data['title']
        mirror = GeoMetadata.mirror_url(post.url)
        url = "#{config['url']}#{mirror}"
        date = post.data['date']&.strftime('%Y-%m-%d')
        desc = post.data['description'] || post.data['excerpt']&.to_s&.strip
        # Truncate description to 200 chars
        if desc && desc.length > 200
          desc = "#{desc[0..196]}..."
        end
        # Strip HTML from excerpt if needed
        desc = desc.to_s.gsub(/<[^>]+>/, '').strip if desc

        content << "- [#{title}](#{url}): #{desc}" if desc && !desc.empty?
        content << "- [#{title}](#{url})" if desc.nil? || desc.empty?
      end
      content << ''

      page = Jekyll::PageWithoutAFile.new(site, site.source, '', 'llms.txt')
      page.content = content.join("\n")
      page.data['layout'] = nil
      site.pages << page
    end
  end

  # Component D: Write clean Markdown mirrors into the built site.
  class MarkdownMirrorWriter
    def self.write(site)
      site.posts.docs.each do |post|
        next if post.data['hidden']

        mirror = GeoMetadata.mirror_url(post.url).sub(%r{\A/}, '')
        dest = File.join(site.dest, mirror)
        FileUtils.mkdir_p(File.dirname(dest))
        source = post.data['geo_markdown_source']
        next if source.nil? || source.empty?

        File.write(dest, source)
      end
    end
  end
end

# Register the hook for JSON-LD injection (post_render)
Jekyll::Hooks.register :documents, :post_render do |document|
  GeoMetadata::GeoJsonLdInjector.process(document, document.site)
end

Jekyll::Hooks.register :pages, :post_render do |page|
  GeoMetadata::GeoPersonJsonLdInjector.process(page, page.site)
end

# Register the hook for Markdown mirrors (after the site is written)
Jekyll::Hooks.register :site, :post_write do |site|
  GeoMetadata::MarkdownMirrorWriter.write(site)
end

# jekyll-archives pages (/tags/<tag>/) get no front-matter defaults, so they had
# no og:image. Give them the site default image.
Jekyll::Hooks.register :pages, :pre_render do |page|
  next unless defined?(Jekyll::Archives::Archive) && page.is_a?(Jekyll::Archives::Archive)

  # default_img is relative ("assets/..."); seo-tag would resolve it under /tags/<tag>/.
  default_img = page.site.config['default_img'].to_s
  next if default_img.empty?

  default_img = "/#{default_img.delete_prefix('/')}" unless default_img.match?(%r{\A(https?:)?//})
  page.data['image'] ||= default_img
end
