<div align="center">

<img height="120px" src=".github/logo.png" alt="Boostify Logo">

<h1>Boostify</h1>

<p>
<strong>Maximize your Discord server boost management</strong>
</p>

<p>
<img src="https://img.shields.io/github/actions/workflow/status/teamboostify/boostify/node.js.yml?branch=main&style=flat-square" alt="Build Status">
<img src="https://img.shields.io/github/license/teamboostify/boostify?style=flat-square&color=FF47B5" alt="License">
<img src="https://img.shields.io/github/v/tag/teamboostify/boostify?style=flat-square&color=FF47B5" alt="Version">
<img src="https://img.shields.io/github/forks/teamboostify/boostify?style=flat-square&color=FF47B5" alt="Forks">
<img src="https://img.shields.io/github/stars/teamboostify/boostify?style=flat-square&color=FF47B5&cacheSeconds=60" alt="Stars">
</p>

<p>
<a href="https://discord.gg/vZgeWhZ9aF">
<img src="https://img.shields.io/discord/1453868977720922287?style=flat-square&logo=discord&logoColor=white&label=Support%20Server&color=5865F2" alt="Discord">
</a>
</p>

</div>

---

# 📖 Overview

> [!NOTE]
> **Boostify is currently a work-in-progress project.**
>
> Our team is actively improving stability, adding new features, and making Boostify better every release. If you encounter an issue, please open a GitHub issue or join our Discord server for support.

---

# 🚀 Quick Start

Get Boostify running in minutes using the official cloud version or self-host it yourself.

## Choose Your Setup

| Option | Description |
| --- | --- |
| ☁️ **Cloud Hosted** | Use the official Boostify bot instantly. |
| 🖥️ **Self Hosted** | Deploy your own Boostify instance using Bun or Docker. |

---

# ☁️ Cloud Hosted

The fastest way to start using Boostify.

## 1. Invite Boostify

[Invite Boostify](https://discord.com/oauth2/authorize?client_id=1453802179789066442)

---

## 2. Required Permissions

Boostify requires the following permissions:

- Add Reactions
- Embed Links
- Manage Roles
- Send Messages
- View Server Subscription Insights

> [!IMPORTANT]
> Place the Boostify role above any reward roles you want it to manage.

---

## 3. Configure Your Server

Once invited, configure features like:

- 🎁 Booster reward roles
- 💬 Auto thank-you messages
- 📜 Logging
- 🛡️ Moderation
- 📊 Booster analytics
- ⚡ Freemium perks

---

# 🖥️ Self Hosting

Self-host Boostify for full control and customization.

---

# Requirements

## Required

- [Bun](https://bun.sh) 1.2+
- Git
- Discord Bot Token

## Optional

- Docker
- PM2
- Reverse Proxy (Nginx/Caddy)

> Boostify stores its data in a local SQLite file (via Bun's built-in
> `bun:sqlite` and Drizzle ORM). There is no database server to install.

---

# Installation

## 1. Clone the Repository

```bash
git clone https://github.com/teamboostify/boostify.git

cd boostify
```

---

## 2. Install Dependencies

```bash
bun install
```

---

## 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
DEBUG=true

BOT_TOKEN=your_bot_token
CLIENT_ID=
GUILD_ID=

GREET_CHANNEL_ID=
LOG_CHANNEL_ID=
MASTER_GUILD=

# Optional: where the SQLite file lives (defaults to ./data/boostify.db)
DATABASE_PATH=
```

> [!WARNING]
> Never share your bot token or commit your `.env` file publicly.

---

# Database Setup

Boostify uses **SQLite** through Bun's built-in `bun:sqlite` driver and
[Drizzle ORM](https://orm.drizzle.team). The schema lives in
[`src/db/schema.ts`](src/db/schema.ts) and migrations are committed in
[`drizzle/`](drizzle).

No database server is required: the file is created automatically on first
start, and pending migrations are applied automatically every time the bot
boots.

## Changing the schema later

Edit `src/db/schema.ts`, then generate and apply a migration:

```bash
bun run db:generate   # writes a new SQL file to drizzle/
bun run db:migrate    # applies pending migrations without starting the bot
```

For quick local iteration you can also push the schema directly (no migration
file):

```bash
bun run db:push
```

Inspect the database with Drizzle Studio:

```bash
bun run db:studio
```

---

# Running Boostify

## Development

```bash
bun run dev
```

## Production

```bash
bun install
bun run build

bun run start
```

`bun run start` applies pending migrations before the bot connects.

---

# 🐳 Docker Deployment

Boostify supports Docker deployments out of the box.

## Build the Image

```bash
docker build -t boostify .
```

## Run the Container

```bash
docker run -d \
  --name boostify \
  --env-file .env \
  boostify
```

## Run with Docker Compose (recommended)

A `docker-compose.yml` is included — it runs the bot with a SQLite database on
a named volume, and applies pending migrations on startup:

```bash
cp .env.example .env   # fill in BOT_TOKEN, CLIENT_ID, etc.
docker compose up -d
```

### Local image vs. published image

The image source is controlled by `IMG` in `.env`:

```bash
# Build the current checkout locally and run it as `local:latest`
IMG=local docker compose up -d --build

# Use the published image (default)
IMG=ghcr.io/teamboostify/boostify:latest docker compose up -d
```

The published image is built automatically by the `build-and-push` GitHub
Actions workflow on every push to `main`.

### Backing up the database

The SQLite file (`/app/data/boostify.db`) lives on the `bot-data` volume:

```bash
docker compose exec bot sh -c 'cp /app/data/boostify.db /app/data/backup.db'
docker compose cp bot:/app/data/backup.db ./boostify-backup.db
```

Useful commands:

```bash
docker compose logs -f bot   # tail bot logs
docker compose down           # stop everything (data is kept)
docker compose down -v        # stop and wipe the database volume
```

---

# 🏗️ Recommended Production Stack

For the best production experience:

- Docker
- PM2
- Linux VPS
- Reverse Proxy (Nginx or Caddy)

---

# ✨ Features

- 🚀 Boost Tracking
- 🎁 Reward Roles
- 💬 Auto Thank-You Messages
- 📊 Booster Analytics
- 🛡️ Moderation
- 📜 Logging
- ⚡ Freemium Perks
- 🐳 Docker Support
- 🔧 Self Hosting
- 🌐 Cloud Hosted Version

---

# ❤️ Support

Need help?

- 💬 [Join the Discord Support Server](https://discord.gg/vZgeWhZ9aF)
- 🐞 [Open a GitHub Issue](https://github.com/teamboostify/boostify/issues/new/choose)
- 📖 [Read the Documentation](https://docs.boostify.breaddevv.cc/)

---

<div align="center">

Made with ❤️ by **Team Boostify**

</div>
