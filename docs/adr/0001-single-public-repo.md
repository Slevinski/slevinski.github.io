# 1. One public repo holds the site source and deploys it

Date: 2026-12-13

The site contains nothing private, so one public GitHub repo holds the source and a GitHub Actions workflow builds and publishes it to GitHub Pages. This replaces the built-output-only `Slevinski/slevinski.github.io` with fresh history. The private `Slevinski/steveslevinski-me` repo is repurposed to hold only official publication work, which stays in `~/Projects`. Employment and job-search content is dropped.
