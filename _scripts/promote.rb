#!/usr/bin/env ruby
# frozen_string_literal: true

# promote.rb — Post today's published blog posts to Mastodon.
#
# Reads _posts/*.md, promotes the ones whose effective date is today, and skips
# posts marked `promote: false` or `hidden: true`. Runs from GitLab CI on the
# daily scheduled pipeline; the job sets TZ=Europe/Zurich.
#
# Manual/forced runs:
#   PROMOTE_SLUGS=slug-a,slug-b  promote only these slugs; when set, the date gate is ignored
#   PROMOTE_MAX=1                hard cap on posts per run (default 1)
#   PROMOTE_DRY_RUN=1            print what would be posted, post nothing
#   PROMOTE_FORCE=1              skip the "already promoted" check for a re-post

require 'yaml'
require 'net/http'
require 'uri'
require 'date'
require 'json'

POSTS_DIR = '_posts'
CONFIG_FILE = '_config.yml'
MAX_STATUS_CHARS = 500
MAX_HASHTAGS = 4
DRY_RUN = ENV['PROMOTE_DRY_RUN'] == '1'

def load_yaml(path)
  YAML.safe_load(File.read(path), permitted_classes: [Time, Date]) || {}
end

def parse_post(path)
  raw = File.read(path)
  match = raw.match(/\A---\s*\n(.*?)\n---\s*\n(.*)/m)
  return nil unless match

  front_matter = YAML.safe_load(match[1], permitted_classes: [Time, Date]) || {}
  [front_matter, match[2]]
end

def effective_date(front_matter, path)
  date = front_matter['date']
  return date.to_date if date.respond_to?(:to_date)

  match = File.basename(path).match(/\A(\d{4})-(\d{2})-(\d{2})-/)
  Date.new(match[1].to_i, match[2].to_i, match[3].to_i) if match
end

def slug_for(front_matter, path)
  permalink = front_matter['permalink'].to_s.sub(%r{\A/}, '').sub(%r{/\z}, '')
  return permalink unless permalink.empty?

  File.basename(path).sub(/\A\d{4}-\d{2}-\d{2}-/, '').sub(/\.md\z/, '')
end

def excerpt_for(front_matter, body)
  text = front_matter['excerpt'] || front_matter['description']
  return text.to_s.strip unless text.to_s.strip.empty?

  body
    .gsub(/```[\s\S]*?```/m, '')
    .gsub(/<[^>]+>/, '')
    .gsub(/[#*_`>~]/m, '')
    .split(/\s+/)
    .first(40)
    .join(' ')
end

def to_hashtag(tag)
  words = tag.to_s.scan(/[[:alnum:]]+/)
  return '' if words.empty?

  hashtag = if words.size == 1
              words.first
            else
              words.map { |w| w =~ /[A-Z]/ ? w : w.capitalize }.join
            end
  "##{hashtag}"
end

def hashtags_for(front_matter)
  tags = front_matter['tags']
  return '' unless tags.is_a?(Array)

  tags
    .map { |tag| to_hashtag(tag) }
    .reject(&:empty?)
    .uniq
    .first(MAX_HASHTAGS)
    .join(' ')
end

def post_status(instance, token, status)
  base = instance.end_with?('/') ? instance : "#{instance}/"
  uri = URI.join(base, 'api/v1/statuses')
  http = Net::HTTP.new(uri.host, uri.port)
  http.use_ssl = uri.scheme == 'https'

  request = Net::HTTP::Post.new(uri)
  request['Authorization'] = "Bearer #{token}"
  request.set_form_data('status' => status)

  response = http.request(request)
  return response if response.code.to_i.between?(200, 299)

  raise "Mastodon HTTP #{response.code}: #{response.body[0, 300]}"
end

def api_base(instance)
  instance.end_with?('/') ? instance : "#{instance}/"
end

def normalize_instance(instance)
  instance = instance.to_s.strip
  return instance if instance.empty? || instance =~ %r{\Ahttps?://}i

  "https://#{instance}"
end

def api_get(instance, token, path, params = {}, authenticated: true)
  uri = URI.join(api_base(instance), path)
  uri.query = URI.encode_www_form(params) unless params.empty?
  http = Net::HTTP.new(uri.host, uri.port)
  http.use_ssl = uri.scheme == 'https'
  request = Net::HTTP::Get.new(uri)
  request['Authorization'] = "Bearer #{token}" if authenticated
  http.request(request)
end

def account_id(instance, token)
  response = api_get(instance, token, 'api/v1/accounts/verify_credentials')
  raise "verify_credentials failed: HTTP #{response.code}" unless response.code.to_i.between?(200, 299)

  JSON.parse(response.body)['id']
end

def already_posted?(instance, token, account, url)
  response = api_get(instance, token, "api/v1/accounts/#{account}/statuses", { limit: 40 }, authenticated: false)
  raise "recent statuses failed: HTTP #{response.code}" unless response.code.to_i.between?(200, 299)

  target = url.sub(/\?.*\z/, '').sub(%r{/\z}, '')
  JSON.parse(response.body).any? { |status| status['content'].to_s.include?(target) }
end

def main
  instance = normalize_instance(ENV['MASTODON_INSTANCE'])
  token = ENV['MASTODON_ACCESS_TOKEN'].to_s.strip

  if !DRY_RUN && (instance.empty? || token.empty?)
    warn 'Skipping promotion: MASTODON_INSTANCE or MASTODON_ACCESS_TOKEN is not set.'
    return 0
  end

  account = nil
  unless DRY_RUN
    begin
      account = account_id(instance, token)
    rescue StandardError => e
      warn "Cannot resolve account for idempotency check: #{e.message}; posting without it"
    end
  end

  config = load_yaml(CONFIG_FILE)
  base_url = config['url'].to_s.sub(%r{/\z}, '')
  today = Date.today
  promoted = 0
  force_mode = ENV.key?('PROMOTE_SLUGS')
  force_slugs = ENV['PROMOTE_SLUGS'].to_s.split(',').map(&:strip).reject(&:empty?)
  force_repost = ENV['PROMOTE_FORCE'] == '1'
  max_promote = (ENV['PROMOTE_MAX'] || '1').to_i
  max_promote = 1 if max_promote < 1
  matched_slugs = []

  Dir.glob(File.join(POSTS_DIR, '*.md')).sort.each do |path|
    parsed = parse_post(path)
    next unless parsed

    front_matter, body = parsed
    next if front_matter['promote'] == false
    next if front_matter['hidden']

    slug = slug_for(front_matter, path)
    next unless force_mode ? force_slugs.include?(slug) : effective_date(front_matter, path) == today
    matched_slugs << slug

    title = front_matter['title'].to_s
    url = "#{base_url}/#{slug}/?ref=mastodon"

    unless DRY_RUN || account.nil? || force_repost
      begin
        if already_posted?(instance, token, account, url)
          puts "SKIP (already promoted): #{title}"
          next
        end
      rescue StandardError => e
        warn "Cannot verify promotion state for #{title}: #{e.message}; posting anyway"
      end
    end

    status = [title, excerpt_for(front_matter, body), url, hashtags_for(front_matter)].reject(&:empty?).join("\n\n")
    status = status[0, MAX_STATUS_CHARS]

    if DRY_RUN
      puts "WOULD PROMOTE: #{title} -> #{url}"
      promoted += 1
      break if promoted >= max_promote
      next
    end

    post_status(instance, token, status)
    puts "PROMOTED: #{title} -> #{url}"
    promoted += 1
    break if promoted >= max_promote
  end

  if force_mode
    warn 'PROMOTE_SLUGS is set but empty; nothing will be promoted.' if force_slugs.empty?
    unknown = force_slugs - matched_slugs
    warn "Unknown slug(s), skipped: #{unknown.join(', ')}" unless unknown.empty?
  end

  puts "Done. #{promoted} post(s) promoted."
  0
rescue StandardError => e
  warn "promote.rb failed: #{e.class}: #{e.message}"
  1
end

exit main
