# Finch Family Fudge

The storefront for Finch Family Fudge, a small family fudge business: browse flavors, pick a
pack size, and pay with Venmo. Live at <https://finchfamilyfudge.com>.

## How ordering works

There is no payment processor and no backend. At checkout:

1. The buyer enters an Instagram handle or a 10-digit phone number.
2. The site makes a short order code (for example `FFF-7K3Q9M`) and posts the code, items, total
   and contact to a Netlify Form named `order`. That form is the seller's private order list.
3. The buyer continues to a prefilled Venmo payment. The Venmo note holds only the order code and
   the items, never the contact details, because Venmo notes can be public.

The logic lives in `src/lib/order.ts` and is covered by `tests/order.test.ts`. The static form
that Netlify detects at deploy time is in `index.html`.

## Stack

- React 19, React Router and TypeScript, built with Vite
- Tailwind CSS 4
- Netlify for hosting and Netlify Forms for orders
- Tests with `node --test`

## Run it

Tools (Node and pnpm) are pinned in `mise.toml`.

```sh
mise install
mise exec -- pnpm install
mise exec -- pnpm dev        # http://localhost:5173
```

| Command                            | What it does                                 |
| ---------------------------------- | -------------------------------------------- |
| `mise exec -- pnpm build`          | Production build into `dist/`                |
| `mise exec -- pnpm preview`        | Serve the production build                   |
| `mise exec -- pnpm test`           | Unit tests in `tests/`                       |
| `mise exec -- pnpm lint`           | ESLint, no warnings allowed                  |
| `mise exec -- pnpm typecheck`      | TypeScript check                             |
| `mise exec -- pnpm format:check`   | oxfmt formatting check                       |
| `mise exec -- pnpm check:versions` | Node and pnpm pins agree across config files |

Order submissions only work on Netlify. Locally the form post gets no handler, so checkout shows
its "could not send" message.

## Changing the menu

- Products, prices, pack sizes, allergens and stock live in `src/data/products.ts`.
- `robots.txt`, `sitemap.xml` and `_redirects` in `public/` list every product page;
  `tests/seo-files.test.ts` fails if they fall out of step with `products.ts`.
- Photos: put originals in `images-src/` and run `scripts/optimize-images.mjs` (instructions at
  the top of the file). It writes AVIF, WebP and JPEG sizes to `public/images/`, strips EXIF
  (including GPS), and updates `src/data/image-manifest.ts`.

## Layout

```
src/
  pages/       Home, Products, ProductPage, Cart, Checkout, About, NotFound
  components/  Navbar, Footer, ProductCard, ProductImage, Button
  context/     Cart and toast state
  data/        Product list and image manifest
  lib/         Order, image and page-meta helpers (pure, unit tested)
tests/         node --test suites
scripts/       Build info, image optimizer, Netlify noindex, version check
```

## Branches and deploys

Work goes to `dev` through pull requests, then is promoted `dev` → `stage` → `prod`. Netlify
builds `prod` as the live site; previews and branch deploys get `noindex`. Each build publishes
`/version.json` with the commit, branch and build time.
