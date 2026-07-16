# Customization summary

This repository is an unofficial fork of [AmRo045/OutlineAdmin](https://github.com/AmRo045/OutlineAdmin).

## Added

- Username/password authentication with first-run super-administrator setup
- `SUPER_ADMIN` and `ADMIN` roles
- Per-administrator Outline Server assignments
- Server-side authorization for server and access-key actions
- Administrator management, password reset and deletion confirmation
- Chinese / English language switching
- Tag filtering for servers and health checks
- Responsive server grids and access-key table layout

## Simplified

- The metrics page only shows total 30-day bandwidth and current bandwidth
- External project, donation and community links were removed from the application UI

## Disabled

- Dynamic access keys
- Notification channels

## Upgrade notes

Back up `/app/data/app.db` before upgrading. Container startup runs `prisma migrate deploy` automatically.

Existing Outline Server credentials remain in the mounted database. Never commit database files, environment files, logs or Outline management JSON to source control.
