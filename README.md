# EV IRAQ Public Listing Page

This repository hosts the public HTTPS page used when sharing EV IRAQ listings.

## Enable GitHub Pages

In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. After deployment, GitHub will show the site URL.

Set that URL as `EXPO_PUBLIC_LISTING_PAGE` in the app build environment, for example:
`https://eviraq2026.github.io/eviraq-listing`

The page reads only approved listing records from the Supabase public API. Never add service-role keys or private credentials here.

## Files

- `index.html`: mobile-friendly Arabic, Kurdish, and English listing page
- `model.js`: approved listing lookup, map and WhatsApp link helpers
