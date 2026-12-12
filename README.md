# GSLabX anime project studio prototype

A mobile-friendly project dashboard for creating and organizing original anime-show ideas. The layout is inspired by the screenshot supplied by the user, but uses GSLabX branding, original sample titles, and CSS-generated cover art.

## What works

- Browse fictional example projects and filter/search the project list.
- Open project details.
- Create a private draft with a title, premise, genre, and visual mood.
- See a clear notice that AI generation is not connected.

Projects and new drafts exist only in page memory and are cleared when the page reloads. The **Generate with AI** action explains that a model and secure backend are not connected; it does not pretend to generate content.

## Run it

Open `index.html` in a browser or use any static web server. The page has no external runtime dependencies or build step.

## Before real AI generation

Connect a licensed model through a secure server-side API; do not put model credentials in browser code. Add user accounts, project persistence, prompt and output safety checks, moderation, content ownership rules, and storage/delivery for generated assets before launch. The `supabase/schema.sql` file is retained from an older prototype and is not used by this page.
