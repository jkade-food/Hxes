# GSLabX creator marketplace

This repository contains a static frontend on GitHub Pages and a Supabase-backed account and booking-request flow. It does not include live video, payments, coin purchases, creator payouts, a connected age-verification vendor, or a moderation console.

## Set up the backend

1. Create a Supabase project at <https://supabase.com/>. Choose a region that is appropriate for your users and data obligations.
2. In the Supabase dashboard, open **SQL Editor**, create a query, paste in `supabase/schema.sql`, and run it. This creates the tables and row-level security policies. Do not disable RLS.
3. In **Authentication → URL Configuration**, set the site URL to `https://jkade-food.github.io/Hxes/` and add that same URL to the allowed redirect URLs. Keep email confirmation enabled and configure production email delivery before launch.
4. Open **Project Settings → API** and copy the project URL and the public anon/publishable key. In `index.html`, replace the empty `url` and `anonKey` values in `window.GSLABX_SUPABASE`. The anon key is intended for browser use; **never use or publish the service-role key**.
5. Commit the public URL/key change to `main`. GitHub Pages will deploy the updated page. Supabase auth and database traffic then run directly between the browser and your Supabase project under the SQL row-level security rules.

Until those values are configured, account controls remain disabled. A user can sign up and sign in after setup, but browsing and booking stay unavailable unless a trusted adult-verification process has set `profiles.is_adult_verified` to true. A creator profile must also be independently age/identity checked and approved before it can be listed. The schema deliberately provides no client-side way to grant verification or create creator listings. Do not manually mark real people verified as a shortcut; connect a suitable verification provider and use an authorized, audited server-side workflow before launch.

## What the first backend version does

- Email/password account creation, sign-in, and sign-out through Supabase Auth.
- Private profile rows; a user can only read their own profile and edit its display name.
- Approved creator listings visible only to verified adult accounts.
- Booking requests visible only to the requesting customer and the owner of the selected creator listing.
- Database policies enforce verified-adult status for browsing and creating booking requests. Requests are pending only; the app does not collect payment or confirm a time.

Booking messages should not contain phone numbers, addresses, identity documents, or other sensitive information. The current schema is a starter and needs production security review, abuse controls, data retention rules, backups, and monitoring before public use.

## Before launch

A real adult creator platform requires jurisdiction-specific legal review, a robust adult age and identity verification vendor, provider consent and moderation processes, reporting/blocking and incident response, and payment/payout providers that explicitly support the intended content and locations. Add a secure server-side admin workflow to manage verification and listings; never expose Supabase service-role credentials to the browser. Add streaming only after those foundations are in place.
