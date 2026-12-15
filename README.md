# Nightfall Links

A responsive dark-themed community link directory for discovering and sharing links by category.

## Features

- Search links by title, URL, description, or category
- Categories for Gaming, Technology, AI Tools, Websites, Design, Education, Entertainment, and Other
- Sort by newest, oldest, or most upvoted
- Submit links with a title, URL, category, and description
- Upvote links
- Nightfall logo and responsive mobile layout

## Run locally

Open `index.html` in a browser.

## Deploy with GitHub Pages

1. Open the repository's **Settings**.
2. Select **Pages** in the sidebar.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.
5. GitHub Pages will publish the site and show its URL in the Pages settings.

## Important: demo storage

This first version stores links and votes in the visitor's browser using localStorage. That means a submission is visible only in that same browser and device; it is not yet a shared community database. To let every visitor see and submit links, connect a backend such as Supabase or Firebase and add appropriate server-side validation and abuse protection. Never put a database service-role secret in frontend code.
