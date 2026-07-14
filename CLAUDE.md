# Portfolio Website

## Overview
Single-file personal portfolio website for Abdulbasit Shamim (UI/UX designer). The entire site — HTML, CSS, and JavaScript — lives in one file: `index.html`. Images are embedded directly in the file as base64 data URIs (converted to WebP for smaller size/faster mobile load).

## Key file
- `index.html` — the whole site. All CSS is in a single `<style>` block, all JS is in `<script>` tags at the bottom. No build step, no bundler, no separate CSS/JS files.

## Structure notes
- Fully responsive with breakpoints for phone (<761px), tablet (761–1023px), laptop (1024–2199px), and 4K (2200px+).
- Includes a "Reviews" section that pulls live review data from a Supabase table (`reviews`), rendered client-side via JS (`reviewsSection()` IIFE). Reviews support drag-and-drop reordering (visual only, resets on refresh, not persisted).
- Review cards show gender-based avatars (male/female illustrated PNGs) assigned via deterministic round-robin, plus a star rating that reflects the score submitted in the review form.
- Custom scrollbar and edge-blur effects on the reviews list, matching the scrollbar style used in the "HR System" case-study modal elsewhere on the site.
- Supabase connection uses only the public anon key (no service_role key is present in the file).

## Deployment
- Hosted on Netlify. Deploy by uploading/publishing the single `index.html` file — no build command needed.

## Conventions when editing
- Keep everything self-contained in `index.html` (no splitting into separate files) unless explicitly asked otherwise.
- After any edit: check brace/tag balance, validate JS syntax (e.g. `node --check`), and confirm the file still opens correctly before considering a change done.
- Preserve existing responsive breakpoints; when asked to change one resolution, don't affect the others unless told to.
