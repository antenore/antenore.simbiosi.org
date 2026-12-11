#!/usr/bin/env ruby
# frozen_string_literal: true

# linkedin.rb — Post today's blog post to LinkedIn, content first.
#
# For each post in _posts/ whose effective date is today, reads the LinkedIn
# section of _distro/<slug>.md: the text after the `**Post` line is published as
# a text-only post (no link in the body), then the `**First comment**` line is
# added as the first comment, with [link] replaced by the post URL.
#
# Skipped: posts with `linkedin: false` or `hidden: true`, distro files with
# `**Priority**: skip`, and LinkedIn sections without a `**Post` line.
# Runs from GitLab CI on the daily scheduled pipeline; the job sets TZ=Europe/Zurich.
#
# Env:
#   LINKEDIN_ACCESS_TOKEN        OAuth token with w_member_social (60-day lifetime)
#   LINKEDIN_AUTHOR_URN          urn:li:person:<id>; if unset, read from /v2/userinfo (needs openid + profile)
#   LINKEDIN_VERSION             API version header, YYYYMM (default below)
# Manual/forced runs:
#   LINKEDIN_SLUGS=slug-a,slug-b only these slugs; when set, the date gate is ignored
#   LINKEDIN_MAX=1               hard cap on posts per run (default 1)
#   LINKEDIN_DRY_RUN=1           print what would be posted, post nothing, no token needed
#
# There is no "already posted" check: reading your own posts needs a scope that
# self-serve apps do not get. The date gate plus one scheduled run a day is the
# guard, so do not re-run a scheduled pipeline by hand on a post day.

require_relative 'post_source'
require 'net/http'
require 'uri'
require 'json'

DISTRO_DIR = '_distro'
API_HOST = 'https://api.linkedin.com'
DEFAULT_VERSION = '202611'
MAX_COMMENTARY_CHARS = 3000
DRY_RUN = ENV['LINKEDIN_DRY_RUN'] == '1'

# Characters reserved by LinkedIn's "little text" format (commentary field).
RESERVED = /[|{}@\[\]()<>#\\*_~]/
HASHTAG = /(?<![[:alnum:]&\/])#([[:alpha:]][[:alnum:]]*)/

# Returns { priority:, post:, comment: } or nil when the distro has no LinkedIn copy.
def linkedin_copy(slug)
  path = File.join(DISTRO_DIR, "#{slug}.md")
  return nil unless File.exist?(path)

  text = File.read(path)
  priority = text[/^\*\*Priority\*\*:\s*(\w+)/i, 1].to_s.downcase
  section = text[/^## LinkedIn\s*\n(.*?)(?=^## |\z)/m, 1].to_s
  lines = section.lines.map(&:chomp)

  start = lines.index { |l| l.start_with?('**Post') }
  return nil unless start

  stop = lines.index { |l| l.start_with?('**First comment') } || lines.size
  post = lines[(start + 1)...stop].join("\n").gsub(/^---\s*$/, '').strip
  comment_line = lines[stop].to_s.sub(/\A\*\*First comment\*\*:?\s*/, '').strip
  comment = comment_line.sub(/\A"(.*)"\z/m, '\1')

  { priority: priority, post: post, comment: comment }
end

# Plain text -> little text: hashtags become templates, everything else reserved is escaped,
# markdown emphasis markers are dropped (LinkedIn does not render them).
def to_little_text(text)
  plain = text.gsub(/\*\*(.+?)\*\*/, '\1').gsub(/__(.+?)__/, '\1')
  out = +''
  last = 0
  plain.to_enum(:scan, HASHTAG).each do
    m = Regexp.last_match
    out << plain[last...m.begin(0)].gsub(RESERVED) { |c| "\\#{c}" }
    out << "{hashtag|\\#|#{m[1]}}"
    last = m.end(0)
  end
  out << plain[last..].gsub(RESERVED) { |c| "\\#{c}" }
end

def comment_text(comment, url)
  return url if comment.empty?
  return comment.gsub('[link]', url) if comment.include?('[link]')

  "#{comment}\n\n#{url}"
end

def request(method, path, token, version, body = nil)
  uri = URI.join(API_HOST, path)
  http = Net::HTTP.new(uri.host, uri.port)
  http.use_ssl = true
  req = method == :post ? Net::HTTP::Post.new(uri) : Net::HTTP::Get.new(uri)
  req['Authorization'] = "Bearer #{token}"
  req['LinkedIn-Version'] = version
  req['X-Restli-Protocol-Version'] = '2.0.0'
  if body
    req['Content-Type'] = 'application/json'
    req.body = JSON.generate(body)
  end
  response = http.request(req)
  return response if response.code.to_i.between?(200, 299)

  raise "LinkedIn #{method.upcase} #{uri.path}: HTTP #{response.code}: #{response.body.to_s[0, 300]}"
end

def author_urn(token, version)
  urn = ENV['LINKEDIN_AUTHOR_URN'].to_s.strip
  return urn unless urn.empty?

  sub = JSON.parse(request(:get, '/v2/userinfo', token, version).body)['sub']
  raise 'userinfo returned no sub; set LINKEDIN_AUTHOR_URN' if sub.to_s.empty?

  "urn:li:person:#{sub}"
end

def create_post(token, version, author, commentary)
  body = {
    author: author,
    commentary: commentary,
    visibility: 'PUBLIC',
    distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false
  }
  response = request(:post, '/rest/posts', token, version, body)
  post_urn = response['x-restli-id'].to_s
  raise "post created but no x-restli-id header returned: #{response.body.to_s[0, 200]}" if post_urn.empty?

  post_urn
end

def create_comment(token, version, author, post_urn, text)
  path = "/rest/socialActions/#{URI.encode_www_form_component(post_urn)}/comments"
  request(:post, path, token, version, { actor: author, object: post_urn, message: { text: text } })
end

def candidates(today, force_slugs)
  Dir.glob(File.join(POSTS_DIR, '*.md')).sort.filter_map do |path|
    parsed = parse_post(path)
    next unless parsed

    front_matter, = parsed
    next if front_matter['linkedin'] == false || front_matter['hidden']

    slug = slug_for(front_matter, path)
    selected = force_slugs ? force_slugs.include?(slug) : effective_date(front_matter, path) == today
    [front_matter, slug] if selected
  end
end

def main
  token = ENV['LINKEDIN_ACCESS_TOKEN'].to_s.strip
  if !DRY_RUN && token.empty?
    warn 'Skipping LinkedIn: LINKEDIN_ACCESS_TOKEN is not set.'
    return 0
  end

  version = ENV['LINKEDIN_VERSION'].to_s.strip
  version = DEFAULT_VERSION if version.empty?
  force_slugs = ENV.key?('LINKEDIN_SLUGS') ? ENV['LINKEDIN_SLUGS'].split(',').map(&:strip).reject(&:empty?) : nil
  max_posts = [(ENV['LINKEDIN_MAX'] || '1').to_i, 1].max
  base_url = site_base_url
  author = DRY_RUN ? '(dry run)' : author_urn(token, version)
  posted = 0
  failed = false

  picked = candidates(Date.today, force_slugs)
  unknown = force_slugs ? force_slugs - picked.map(&:last) : []
  warn "Unknown slug(s), skipped: #{unknown.join(', ')}" unless unknown.empty?

  picked.each do |front_matter, slug|
    break if posted >= max_posts

    title = front_matter['title'].to_s
    copy = linkedin_copy(slug)
    if copy.nil? || copy[:priority] == 'skip' || copy[:post].empty?
      puts "SKIP (no LinkedIn copy or priority skip): #{title}"
      next
    end

    url = "#{base_url}/#{slug}/?ref=linkedin"
    commentary = to_little_text(copy[:post])
    if commentary.length > MAX_COMMENTARY_CHARS
      warn "SKIP (commentary #{commentary.length} chars > #{MAX_COMMENTARY_CHARS}): #{title}"
      failed = true
      next
    end
    comment = comment_text(copy[:comment], url)

    if DRY_RUN
      puts "WOULD POST: #{title}\n--- commentary (little text) ---\n#{commentary}\n--- first comment ---\n#{comment}\n"
      posted += 1
      next
    end

    post_urn = create_post(token, version, author, commentary)
    puts "POSTED: #{title} -> #{post_urn}"
    posted += 1
    begin
      create_comment(token, version, author, post_urn, comment)
      puts "COMMENTED: #{comment}"
    rescue StandardError => e
      warn "Post is live but the first comment failed, add it by hand: #{comment}\n#{e.message}"
      failed = true
    end
  end

  puts "Done. #{posted} post(s)."
  failed ? 1 : 0
rescue StandardError => e
  warn "linkedin.rb failed: #{e.class}: #{e.message}"
  1
end

exit main
