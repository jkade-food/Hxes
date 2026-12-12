# GSLabX admin announcements demo

A small Node.js/TypeScript demo for sending a single, deliberate announcement to browsers connected to this server. It is not a flooder: the server requires an admin token, limits messages to 240 characters, and enforces a 30-second global cooldown.

This demo uses Server-Sent Events to update connected pages. It is not yet connected to a game server or player accounts; integrate the server-side event with your own authenticated game session system before using it as a real in-game feature.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```sh
npm install
```

Set `ADMIN_TOKEN` to a strong private value, then start the dev server:

```sh
ADMIN_TOKEN="replace-with-a-private-token" npm run dev
```

Open <http://localhost:3000> in two browser tabs. Enter the token in one tab and send an announcement; connected tabs display it. Keep the token out of source control and do not expose it in client-side code or public logs.

To build and test:

```sh
npm test
npm run build
```

For deployment, configure `ADMIN_TOKEN` as a server-side environment secret and add HTTPS, real admin authentication, and any persistence or moderation your game requires.
