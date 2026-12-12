# GSLabX streaming catalog prototype

A static, mobile-friendly catalog mockup with original fictional titles and CSS/SVG cover art. It was inspired by the general layout of the reference screenshot, without using Trimz branding, artwork, characters, or story text.

## What works

- Filter the sample catalog by category.
- Search original sample titles.
- Add and remove stories from a browser-only My List.
- Open a playback preview dialog.

Playback is a placeholder: there are no video files, licensed episodes, subscriptions, accounts, or payments connected. The My List is stored in memory and resets when the page reloads.

## Run locally

Open `index.html` in a browser or serve the repository with any static web server. No build step or external runtime dependency is needed.

The `supabase/schema.sql` file is retained from the previous account/booking prototype and is not used by this catalog page.

## Before launch

Use only original or properly licensed stories, artwork, and video. A production streaming service needs a backend, secure video delivery, content rights, user accounts, moderation, privacy controls, and payment/subscription processing. This prototype does not provide any of those services.
