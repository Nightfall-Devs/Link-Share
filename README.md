# Nightfall Links

A responsive dark-themed link directory where visitors create their own categories and share links individually or in bulk.

## Features

- Create custom categories instead of using preset categories
- Add a link to one of your categories
- Bulk share: paste multiple URLs, one per line, and add them to a category together
- Search and sort links
- Upvote links
- Responsive layout and Nightfall branding

## Run locally

Open `index.html` in a browser.

## Deploy with GitHub Pages

1. Open the repository's **Settings**.
2. Select **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.

## Storage note

This starter version stores categories, links, and votes in each visitor's browser using localStorage. Other visitors will not see those changes yet. A shared backend such as Supabase or Firebase is needed for a public community directory. Never put a database service-role secret in frontend code.
