# GSLabX virtual host prototype

This repository contains a static discovery-page prototype and a Supabase-backed account and booking-request flow. The sample host cards are clearly labeled fictional AI characters. Room previews and gift effects are visual demos only.

It does not include AI generation, live video, paid gifts, payments, coin purchases, creator payouts, a connected age-verification provider, or a moderation console. Adult creator listings and bookings remain locked until trusted adult verification is integrated.

## Prototype interactions

- Browse fictional AI host cards and open a room preview.
- Preview a gift effect; no gift is sent and no money is charged.
- Sign up or sign in with Supabase.

## Set up the backend

1. Create a Supabase project at <https://supabase.com/>. Choose a region that is appropriate for your users and data obligations.
2. In the Supabase dashboard, open **SQL Editor**, create a query, paste in `supabase/schema.sql`, and run it. This creates the tables and row-level security policies. Do not disable RLS.
3. In **Authentication → URL Configuration**, set the site URL to `https://jkade-food.github.io/Hxes/` and add that same URL to the allowed redirect URLs. Keep email confirmation enabled and configure production email delivery before launch.
4. The project URL and public publishable key are configured in `index.html`. The publishable key is intended for browser use; **never put a service-role or other secret key in this file**.
5. Supabase auth and database traffic run directly between the browser and the project under the SQL row-level security rules.

Until those values are configured, account controls remain disabled. A user can sign up and sign in after setup, but browsing and booking stay unavailable unless a trusted adult-verification process has set `profiles.is_adult_verified` to true. A creator profile must also be independently age/identity checked and approved before it can be listed. The schema deliberately provides no client-side way to grant verification or create creator listings. Do not manually mark real people verified as a shortcut; connect a suitable verification provider and use an authorized, audited server-side workflow before launch.

## What the first backend version does

- Email/password account creation, sign-in, and sign-out through Supabase Auth.
- Private profile rows; a user can only read their own profile and edit its display name.
- Approved creator listings visible only to verified adult accounts.
- Booking requests visible only to the requesting customer and the owner of the selected creator listing.
- Database policies enforce verified-adult status for browsing and creating booking requests. Requests are pending only; the app does not collect payment or confirm a time.

Booking messages should not contain phone numbers, addresses, identity documents, or other sensitive information. The current schema is a starter and needs production security review, abuse controls, data retention rules, backups, and monitoring before public use.

## Before launch

A real platform requires jurisdiction-specific legal review, adult-user and creator identity verification, provider consent and moderation processes, reporting/blocking and incident response, and video and payment/payout providers that explicitly support the intended content and locations. Any AI character must remain clearly disclosed as AI. Add secure server-side workflows for verification, listings, streaming, and gifts; never expose Supabase service-role credentials to the browser. Keep real adult streams and payments disabled until those foundations are in place.
