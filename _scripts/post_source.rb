# frozen_string_literal: true

# post_source.rb — Reading posts from _posts/, shared by promote.rb (Mastodon)
# and linkedin.rb (LinkedIn).

require 'yaml'
require 'date'

POSTS_DIR = '_posts'
CONFIG_FILE = '_config.yml'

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

def site_base_url
  load_yaml(CONFIG_FILE)['url'].to_s.sub(%r{/\z}, '')
end
