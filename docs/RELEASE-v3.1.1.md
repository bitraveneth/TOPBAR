# TOPBAR v3.1.1

Lets you reset the admin password from the server `.env` without touching verification codes or imports.

| | |
|---|---|
| **Version** | 3.1.1 |
| **Previous** | [v3.1.0](./RELEASE-v3.1.0.md) |

---

## Admin password from `.env`

`ADMIN_USERNAME` and `ADMIN_PASSWORD` still create the first admin only.

To reset an existing admin password:

1. In `.env` set `ADMIN_USERNAME`, `ADMIN_PASSWORD` (at least 8 characters), and `ADMIN_RESET_PASSWORD=1`.
2. Restart the API.
3. Sign in at `/admin/login`.
4. Remove `ADMIN_RESET_PASSWORD=1` from `.env` so the next restart does not reset it again.

This updates that admin row only. It does not migrate, reset, or delete the database.

---

## Update the server

```bash
git fetch --tags
git checkout v3.1.1
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
```

Restart the API. Keep the same `.env` `DATABASE_URL`. Do not run `prisma migrate reset`.

---

*Tag `v3.1.1` · TOPBAR © 2026*
