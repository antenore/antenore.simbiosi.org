#!/usr/bin/env ruby
# frozen_string_literal: true

# generate_distro.rb — Generate distribution templates for blog posts
#
# Usage:
#   ruby _scripts/generate_distro.rb              # Process all posts
#   ruby _scripts/generate_distro.rb _posts/file  # Process single post

require 'yaml'
require 'fileutils'

DISTRO_DIR = '_distro'
DISTRO_MAP_FILE = '_data/distro_map.yml'
POSTS_DIR = '_posts'

def load_distro_map
  return {} unless File.exist?(DISTRO_MAP_FILE)

  YAML.safe_load(File.read(DISTRO_MAP_FILE)) || {}
end

def parse_post(path)
  content = File.read(path)
  return nil unless content =~ /\A---\s*\n(.*?)\n---\s*\n(.*)/m

  front_matter = YAML.safe_load(Regexp.last_match(1), permitted_classes: [Time, Date]) || {}
  body = Regexp.last_match(2)

  # Word count
  text = body.gsub(/```[\s\S]*?```/m, '').gsub(/<[^>]+>/, '')
  word_count = text.split(/\s+/).reject(&:empty?).length

  # Code blocks
  code_blocks = body.scan(/^```/).length / 2

  front_matter.merge(
    'body' => body,
    'word_count' => word_count,
    'code_blocks' => code_blocks,
    'filename' => File.basename(path)
  )
end

def subreddits_for_post(post, distro_map)
  tags = post['tags'] || []
  subs = []
  tags.each do |tag|
    mapping = distro_map[tag]
    next unless mapping

    subs.concat(mapping['subreddits'] || [])
  end
  subs.uniq
end

def hn_relevant?(post, distro_map)
  tags = post['tags'] || []
  tags.any? { |tag| distro_map.dig(tag, 'hn') }
end

def tone_for_post(post, distro_map)
  tags = post['tags'] || []
  tones = tags.filter_map { |tag| distro_map.dig(tag, 'tone') }
  # Most common tone wins
  return 'technical' if tones.empty?

  tones.group_by(&:itself).max_by { |_, v| v.length }.first
end

def generate_template(post, distro_map)
  title = post['title']
  description = post['description'] || ''
  excerpt = post['excerpt'] || description
  keywords = post['keywords'] || post['tags'] || []
  tech_entities = post['tech_entities'] || []
  word_count = post['word_count']
  code_blocks = post['code_blocks']
  original = post['original_research']

  subreddits = subreddits_for_post(post, distro_map)
  hn = hn_relevant?(post, distro_map)
  tone = tone_for_post(post, distro_map)

  lines = []
  lines << "# Distribution Template: #{title}"
  lines << ''
  lines << "**Source**: #{post['filename']}"
  lines << "**Words**: #{word_count} | **Code blocks**: #{code_blocks} | **Tone**: #{tone}"
  lines << "**Original research**: #{original ? 'Yes' : 'No'}"
  lines << ''

  # Technical summary
  lines << '## Technical Summary'
  lines << ''
  lines << excerpt.to_s
  unless tech_entities.empty?
    lines << ''
    lines << "**Technologies**: #{tech_entities.join(', ')}"
  end
  lines << ''

  # HN hook
  if hn
    lines << '## Hacker News'
    lines << ''
    lines << "**Title**: #{title}"
    lines << ''
    lines << '**Talking points for comments**:'
    keywords.first(3).each { |k| lines << "- #{k}" }
    if original
      lines << '- Based on real-world production experience'
    end
    lines << ''
  end

  # Reddit hooks
  unless subreddits.empty?
    lines << '## Reddit'
    lines << ''
    subreddits.each do |sub|
      lines << "### #{sub}"
      lines << ''
      lines << "**Title suggestion**: #{title}"
      lines << ''
      lines << '**Context note**: Adapt to subreddit rules. Self-posts preferred where required.'
      lines << ''
    end
  end

  # Talking points
  lines << '## Key Talking Points'
  lines << ''
  keywords.each { |k| lines << "- #{k}" }
  lines << "- #{word_count} words of #{tone} content" if word_count
  lines << '- Independent analysis on public data' if original
  lines << ''

  # Contextual notes
  lines << '## Contextual Notes'
  lines << ''
  lines << '- Author: Antenore Gatta (25+ years IT, Kyndryl, former Remmina lead maintainer 2014-2023)'
  lines << "- Blog: https://antenore.simbiosi.org"
  lines << '- Tone: practitioner sharing real-world experience, not vendor marketing'
  if post['hidden']
    lines << '- NOTE: This is a project page, not a regular blog post'
  end
  lines << ''

  lines.join("\n")
end

def slug_from_filename(filename)
  # Remove date prefix and extension
  filename.sub(/^\d{4}-\d{2}-\d{2}-/, '').sub(/\.md$/, '')
end

# Main
distro_map = load_distro_map

if ARGV.empty?
  # Process all posts
  posts = Dir.glob("#{POSTS_DIR}/*.md").reject { |f| File.basename(f) == '.gitkeep' }
else
  posts = ARGV
end

FileUtils.mkdir_p(DISTRO_DIR)

posts.each do |path|
  post = parse_post(path)
  unless post
    warn "SKIP: Could not parse #{path}"
    next
  end

  slug = slug_from_filename(post['filename'])
  output_path = "#{DISTRO_DIR}/#{slug}.md"
  content = generate_template(post, distro_map)
  File.write(output_path, content)
  puts "GENERATED: #{output_path}"
end

puts "\nDone. #{posts.length} templates generated in #{DISTRO_DIR}/"
