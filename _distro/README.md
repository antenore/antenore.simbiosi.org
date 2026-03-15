# Distribution Templates

Auto-generated content distribution templates for each blog post.

## Usage

```bash
# Generate for all posts
ruby _scripts/generate_distro.rb

# Generate for a single post
ruby _scripts/generate_distro.rb _posts/2025-03-11-taming-aws-marketplace-governance-in-complex-environments.md
```

## Structure

Each template contains:
- **Technical summary** — core message for sharing
- **Hacker News** — title and talking points (if relevant)
- **Reddit** — per-subreddit title suggestions based on tag mapping
- **Key talking points** — bullet points for any platform
- **Contextual notes** — author context and tone guidance

## Channel Mapping

Defined in `_data/distro_map.yml`. Maps post tags to subreddits, HN relevance, and recommended tone.
