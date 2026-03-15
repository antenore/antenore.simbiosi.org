# GEO Metadata Setup

## Overview

This site uses a custom Jekyll plugin (`_plugins/geo_metadata.rb`) for Generative Engine Optimization. It adds:

1. **Supplementary JSON-LD** — enriched structured data alongside jekyll-seo-tag
2. **llms.txt** — machine-readable site summary for LLM crawlers
3. **GEO metrics** — per-post code block count, word count, tech density

## Configuration

In `_config.yml`, the `geo_*` block controls the plugin:

```yaml
geo_author_name: "Your Name"
geo_author_url: "https://your-site/about/"
geo_author_bio: "Short bio for llms.txt"
geo_author_sameAs:
  - "https://github.com/you"
  - "https://linkedin.com/in/you"
geo_expertise:
  - "Topic 1"
  - "Topic 2"
donation_url: "https://buymeacoffee.com/..."
support_url: "/support/"
```

## Post Front-Matter

For best GEO results, include these fields in each post:

```yaml
keywords:
  - specific search term 1
  - specific search term 2
tech_entities:
  - Technology1
  - Framework2
original_research: true/false
code_density: low/medium/high
```

See `_drafts/_template.md` for a complete template.

## Distribution Templates

Generate sharing templates for all posts:

```bash
ruby _scripts/generate_distro.rb
```

Channel mapping is in `_data/distro_map.yml`.

## How It Works

- `jekyll-seo-tag` generates a `BlogPosting` JSON-LD block (author, dates, headline)
- `geo_metadata.rb` adds a second `TechArticle`/`Article` block with: `@id`, `author.sameAs`, `keywords`, `about` (tech entities), `isPartOf`, `creativeWorkStatus`
- Two JSON-LD blocks on the same page are valid per Google's guidelines
- The `@id` field uses the canonical URL, enabling search engines to merge both blocks
