# TOPBAR v3.1.0

The admin desk can now run the product catalog: categories, product status, and which products appear on the homepage. Product pages also support optional Product Features cards.

| | |
|---|---|
| **Version** | 3.1.0 |
| **Previous** | [v3.0.0](./RELEASE-v3.0.0.md) |
| **Repository** | [bitraveneth/TOPBAR](https://github.com/bitraveneth/TOPBAR) |
| **Stack** | React · Vite · Express · Prisma · Postgres |

This is a feature release after v3.0.0 (not a patch). Verification codes, imports, and the live database stay as they are.

---

## What changed

### Catalog

- Products can be **deleted**, **activated**, or **deactivated** from `/admin/products`. Inactive products stay in the desk and leave the public site.
- Each product shows an **Active** / **Inactive** tag. The list filter is All / Active / Inactive plus category chips.
- Delete and activate/deactivate use the admin confirm dialog, not the browser prompt.

### Categories and menu

- `/admin/categories` adds, renames, and deletes category names.
- A category can be deleted even if products still use it. Those products stay online, without that category. The name leaves the Products menu.
- The public **Products** menu lists category names from the desk. Product names in that menu stay as they were. There is no top-level Category item and no Browse / All Products link.

### Homepage Our Products

- Homepage **Our Products** is a chosen list. A new category does not appear there by itself.
- Pick products in `/admin/homepage` → **Our Products**, or tick **Show in Our Products on the homepage** on the product editor.
- The four TOPBAR series stay on the homepage.

### Product pages

- Optional **Product Features** (photo plus icon cards) can be edited per product.
- TOPBAR 8000 / 40000 / 50000 / 60000 keep their **Key Specs** layout.

### Admin users

- `/admin/users` can change an account **username** and **password**.
- Changing `.env` `ADMIN_USERNAME` / `ADMIN_PASSWORD` does not update an account that already exists. Use the users page after the first start.

---

## What this release does not touch

- Import codes, verification codes, and check history stay in Postgres.
- Use `npx prisma migrate deploy` only. Do **not** run `prisma migrate reset`, `prisma db push --force-reset`, or drop the database.
- Keep the same `.env` `DATABASE_URL` and `DIRECT_URL`.
- Uploaded files in `public/uploads/` stay on disk. Do not empty that folder.

There are no new database migrations in v3.1.0. `migrate deploy` applies nothing new and does not delete rows.

---

## Update the server

Do this on the machine that already serves topbarvape.com. Leave the current site running until the new build is ready.

1. In the site directory:

```bash
git fetch --tags
git checkout v3.1.0
```

2. Keep the existing `.env`. Do not replace it with `.env.example`. Do not change `DATABASE_URL`.

3. Install and build. This does not wipe codes:

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
```

4. Restart the API process the same way you already run it (`systemd` or similar):

```bash
NODE_ENV=production node --env-file=.env server/index.js
```

It still listens on port `4000`.

5. Reload Nginx if you changed its config. Most updates only need the new `dist/` and API restart:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

6. Check `/verify-products` with a known code, then sign in at `/admin/login`.

---

## Change the admin username or password

1. Sign in at `/admin/login` with the current account.
2. Open **Users**.
3. On that account:
   - **Username** — type the new name (3–32 letters, numbers, dots, or dashes) and press **Update**.
   - **New password** — type at least 8 characters and press **Update**.
4. Sign out, then sign in with the new username and password.

Leave `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env` as they are. Those values only create the first admin when the database has no matching user. They do not overwrite an existing account.

---

## Credits

Designed and developed by **Alex** — [GitHub](https://github.com/bitraveneth)

*Tag `v3.1.0` · TOPBAR © 2026*
