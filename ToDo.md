# Blog Improvement TODO

## Important Notes
- Main repository on **GitLab** (not GitHub)
- Current repository does not contain assets due to space limitations
- Changes must maintain compatibility with GitLab CI/CD pipeline

## Completed Tasks
- [x] Fix blog title highlighting issue
- [x] Update About page with focus on cloud governance/AWS
- [x] Highlight current certifications
- [x] Update skills to reflect CV
- [x] Update Gemfile and Jekyll versions
- [x] Migrate to Jekyll 4.3.4 and SCSS instead of SASS
- [x] Fix Sass @import deprecation warnings
- [x] Test compatibility with GitLab CI/CD
- [x] Implement image compression
- [x] Configure lazy loading
- [x] Remove Disqus (not used)
- [x] Remove Google Analytics (not used)
- [x] Simplify author block (removed social sharing buttons)
- [x] Modernize favicon implementation
- [x] Improve theme switcher
- [x] Implement cookie consent with options for "Accept All" and "Necessary Only"
- [x] Remove unused CSS (social-share.css, subscribe.css, related-posts.css)
- [x] Optimize font loading
- [x] Organize assets by size/type
- [x] Fix image display issues in blog posts
- [x] Improve default layout for better space utilization
- [x] Fix duplicated content on home page
- [x] Update AWS Access Key blog post with cautionary notes and updated date
- [x] Review and improve ACPI DSDT article format and SEO optimization
- [x] Move pages to directory structure (about.md, blog.html, projects.html, tags.html, 404.html)
- [x] Fix theme flickering when changing pages
- [x] Refactor Interactive Diabetes Guide for better performance and integration
- [x] Improve Diabetes Guide styling to match blog theme
- [x] Implement responsive images with srcset
- [x] Implement WebP image format with fallbacks
- [x] Create image gallery component
- [x] Add missing alt attributes to images
- [x] Implement automatic fallback alt text generation
- [x] Add skip-to-content link for keyboard users
- [x] Improve ARIA attributes in navigation and interactive elements
- [x] Add proper roles and ARIA labels to components
- [x] Create dedicated accessibility CSS file
- [x] Fix color contrasts
- [x] Replace FontAwesome with Simple Icons for brand icons
- [x] Improve theme switcher with better labels and positioning
- [x] Style social share buttons and footer social links
- [x] Unify icon styles using text-based icons for consistency
- [x] Remove unnecessary includes (related-posts.html, subscribe.html)
- [x] Improve navigation link contrast for better accessibility
- [x] Implement minimalist black & white theme
- [x] Update critical CSS for essential styles
- [x] Simplify theme switcher CSS
- [x] Simplify icons CSS
- [x] Update cookie consent CSS to match minimalist theme
- [x] Unify redundant .scss files
- [x] Implement CSS variables for theme
- [x] Remove unused styles
- [x] Use CSS variables approach for dark mode with smooth transitions
- [x] Implement Material Design touches (elevation, spacing grid, transitions)
- [x] Improve focus states for better keyboard accessibility
- [x] Enhance contrast for WCAG 2.1 AA compliance
- [x] Create consistent spacing using 8px grid system
- [x] Add subtle elevation shadows for interactive elements
- [x] Implement smooth transitions for state changes
- [x] Replace deprecated Sass @import with @use
- [x] Fix Sass color functions to work with CSS variables
- [x] Improve navigation styling for better usability and accessibility
- [x] Fix avatar styling with proper clip-path and object-fit
- [x] Simplify CSS structure by removing redundant critical CSS file
- [x] Fix SCSS lint error in main.scss
- [x] Create a fully responsive fluid navigation bar that works in both themes
- [x] Improve header styling for better readability and spacing
- [x] Enhance avatar appearance with proper sizing and subtle effects
- [x] Fix content alignment and responsiveness across different screen sizes
- [x] Refactor main content typography and spacing for better readability
- [x] Enhance footer styling with improved spacing and layout
- [x] Modernize cookie consent banner with Material Design principles
- [x] Improve social links hover effects and spacing
- [x] Fix Sass compilation error with CSS variables and darken() function
- [x] Remove jemoji dependency to avoid nokogiri installation issues on Windows
- [x] Simplify Gemfile by removing unused gems (jekyll-gist, jekyll-spaceship)
- [x] Add Ruby 3.4+ compatibility gems (csv, base64, bigdecimal, stringio)
- [x] Implement directory security measures to prevent directory listing
- [x] Integrate Exercise Database with theme styling and Jekyll structure
- [x] Add support options with BuyMeACoffee, Liberapay and Codeium referral
- [x] Implement progressive loading system for Exercise Database
- [x] Add local storage caching for faster loading of exercise data
- [x] Create vertical layout for Exercise Database for better mobile experience
- [x] Add support buttons to project pages (Exercise Database and Diabetes Guide)
- [x] Add Exercise Database to projects page
- [x] Enhance Exercise Database with multiple categories per exercise
- [x] Add isolation exercises and bodyweight exercises to the database
- [x] Improve Exercise Database UI with better checkbox alignment and responsive design
- [x] Implement visual distinction between primary and secondary muscles
- [x] Fix caching mechanism in Exercise Database for better performance
- [x] Improve modal display with better organization of exercise details

## In Progress
- [ ] Test accessibility improvements on various devices
- [ ] Consider adding more exercise categories (e.g., stretching, cardio)
- [ ] Explore adding exercise images or animations

## Future Enhancements

### Priority 1: Performance Optimization
- [ ] Implement service worker for offline access
- [ ] Add manifest.json for PWA capabilities
- [ ] Optimize critical rendering path
- [ ] Implement code splitting for JavaScript
- [ ] Add preload hints for critical resources

### Priority 2: Content and Features
- [ ] Create dedicated page for certifications with logos and descriptions
- [ ] Add project portfolio with case studies
- [x] Implement reading time estimate for blog posts (read-time.html include)
- [x] Add table of contents for longer posts (toc.html include, auto-generated JS)
- [ ] Create category pages with descriptions

### Priority 3: User Experience
- [ ] Implement search functionality
- [x] Add related posts based on tags (in post.html layout)
- [ ] Create custom 404 page with search and popular posts
- [ ] Add progress bar for blog posts
- [x] Implement syntax highlighting for code blocks (rouge highlighter configured)

### Priority 4: GEO Optimization (Completed 2026-03-15)
- [x] JSON-LD structured data plugin (_plugins/geo_metadata.rb)
- [x] Auto-generated llms.txt for LLM discoverability
- [x] Contextual donation CTAs (per-post donation_context front matter)
- [x] "Watch Out" gotcha sections across all technical posts
- [x] Content audit: all posts enriched with keywords, tech_entities, excerpt
- [x] Distribution templates for social media (_distro/)

### Priority 5: FreeBSD Orchestration Series (In Progress)
- [x] Post 0: Landscape analysis and POC announcement (2026-03-15)
- [x] Post 1.5: FreeBSD VM headless setup guide (2026-03-16)
- [ ] Post 2: Environment setup - ocijail, Podman, first container
- [ ] Post 3: Networking - VNET jails, pf NAT, service discovery
- [ ] Post 4: Storage - ZFS datasets as container volumes
- [ ] Post 5: Scheduling - minimal scheduler with YAML manifests
- [ ] Post 6: Multi-node and real workloads
