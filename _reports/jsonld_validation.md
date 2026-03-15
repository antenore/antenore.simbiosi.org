# JSON-LD Validation Report

Generated: 2026-03-15

## Results

| Post | JSON-LD Blocks | Valid | CTA Present |
|------|---------------|-------|-------------|
| /no-comment/ | 2 | PASS | Yes |
| /aria-blog-post/ | 2 | PASS | Yes |
| /blog/2025/03/taming-aws-access-key-beast-secure-cli-patterns/ | 2 | PASS | Yes |
| /blog/2025/03/aws-marketplace-governance/ | 2 | PASS | Yes |
| /linux-compose-key-sequences/ | 2 | PASS | Yes |
| /fixing-broken-acpi-dsdt-linux/ | 2 | PASS | Yes |
| /zsh-vs-bash/ | 2 | PASS | Yes |
| /shell-tidbits/ | 2 | PASS | Yes |
| /returning-to-blogging/ | 2 | PASS | Yes |
| /no-comment-encrypted/ | 2 | PASS | Yes |

## Summary

- **10/10** blog posts have 2 valid JSON-LD blocks (BlogPosting from jekyll-seo-tag + supplementary TechArticle/Article)
- **10/10** blog posts have the donation CTA
- **2 project pages** (Remmina, VimSafe) are correctly excluded (hidden=true)
- **llms.txt** generated with 10 posts, sorted by tech density
- **feed.xml** contains 10 entries

## JSON-LD Structure

Block 1 (jekyll-seo-tag):
- `@type: BlogPosting`
- `author`, `datePublished`, `dateModified`, `headline`, `description`

Block 2 (geo_metadata plugin):
- `@type: TechArticle` (if >2 code blocks) or `Article`
- `@id` (canonical URL, enables JSON-LD merging)
- `author` with `sameAs` links
- `keywords` from front-matter
- `about` array of `Thing` entities from `tech_entities`
- `isPartOf` WebSite reference
- `creativeWorkStatus` if `original_research: true`
