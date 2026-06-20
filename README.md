# 🏥 SundhedDK

> Danmarks moderne sundhedsplatform — a premium, accessible, bilingual healthcare web app concept built with Next.js 14, blending online telehealth with physical clinic/kiosk discovery.

![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwindcss)
![License](https://img.shields.io/badge/license-Demo%2FPortfolio-lightgrey)

A fictional but production-shaped reference implementation for a Danish national-style hospital platform. Built to demonstrate a "Nordic Minimalist" design system, strict accessibility, internationalisation, and authentication patterns suitable for healthcare-grade products.

---

## ✨ Features

- **Bilingual (DA / EN)** routing via `next-intl`, with Danish as the default locale
- **MitID-style authentication** (mocked) alongside standard email/password, via NextAuth.js
- **Telehealth booking flow** — specialty filters, live doctor availability, multi-step booking modal
- **Locations & Kiosks directory** — search, type filters, capacity bars, and a QR check-in code generator
- **Protected patient dashboard** — upcoming appointments, lab results table, prescriptions with refill requests
- **WCAG 2.1 AA-minded** — skip-links, visible focus rings, `aria-live` regions, semantic landmarks, accessible tables
- **GDPR-flavoured UX** — cookie consent banner, compliance badges, data-handling notices throughout
- **Nordic Minimalist design system** — custom Tailwind palette (`nordic` blue / `sage` green / `slate` neutrals), reusable component classes in `globals.css`

> **Note:** All medical data, doctors, locations, and the MitID flow are **mocked** for demonstration. See [Replacing the mocks](#-replacing-the-mocks-for-production) before using this as a real product.

---

## 🧱 Tech Stack

| Layer          | Choice                                      |
|----------------|----------------------------------------------|
| Framework      | [Next.js 14](https://nextjs.org/) (App Router, Server Components) |
| Language       | TypeScript (strict mode)                     |
| Styling        | Tailwind CSS 3 + custom design tokens         |
| Auth           | [NextAuth.js](https://next-auth.js.org/) (Credentials provider, mocked MitID) |
| i18n           | [next-intl](https://next-intl-docs.vercel.app/) |
| Forms          | react-hook-form + Zod                        |
| Icons          | [lucide-react](https://lucide.dev/)          |
| Dates          | date-fns (with Danish locale)                 |

---

## 📁 Project Structure

```
sundhedsdk/
├── .github/workflows/ci.yml      # Lint + type-check + build on every push/PR
├── public/
│   └── site.webmanifest
├── src/
│   ├── app/
│   │   ├── layout.tsx            # Root layout — providers, Navbar, Footer, cookie banner
│   │   ├── page.tsx              # Homepage
│   │   ├── globals.css           # Design tokens + component classes
│   │   ├── middleware.ts         # next-intl locale routing
│   │   ├── telehealth/page.tsx   # Video consultation booking
│   │   ├── locations/page.tsx    # Clinics, kiosks, map, QR check-in
│   │   ├── login/page.tsx        # MitID + email/password sign-in
│   │   ├── dashboard/page.tsx    # Protected patient portal
│   │   └── api/auth/nextauth/    # NextAuth route handler + config
│   ├── components/
│   │   ├── layout/               # Navbar, Footer
│   │   ├── sections/             # Page-specific client components
│   │   │   ├── LocationsClient.tsx
│   │   │   ├── TelehealthClient.tsx
│   │   │   ├── LoginForm.tsx
│   │   │   └── DashboardClient.tsx
│   │   └── shared/                # AuthProvider, CookieBanner
│   ├── data/                      # Typed mock data (doctors, locations, dashboard)
│   ├── lib/                        # i18n config, cn() utility
│   └── messages/                   # da.json / en.json translation files
├── .env.example
├── .eslintrc.json
├── .gitignore
├── next.config.js
├── tailwind.config.js
└── package.json
```

Every page follows the same pattern: a **Server Component** handles metadata, data-fetching, and auth guards, then passes data down to a **Client Component** only where interactivity (forms, filters, modals) is required — keeping the shipped JS minimal.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18.18+ (20.x recommended)
- npm, pnpm, or yarn

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/sundhedsdk.git
cd sundhedsdk
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Then generate a real NextAuth secret and drop it into `.env.local`:

```bash
openssl rand -base64 32
```

| Variable               | Description                                              |
|-------------------------|------------------------------------------------------------|
| `NEXTAUTH_URL`          | Base URL of the app (`http://localhost:3000` in dev)       |
| `NEXTAUTH_SECRET`       | Random secret used to sign session JWTs — **required**     |
| `NEXT_PUBLIC_APP_URL`   | Public app URL, used for Open Graph metadata                |
| `MITID_CLIENT_ID/SECRET`| Placeholder for a real MitID broker integration (see below) |

### 3. Run the dev server

```bash
npm run dev
```

Visit **http://localhost:3000**.

### 4. Try the demo login

On `/login`, use either:

- **MitID button** — instantly signs in with a mocked token (no real MitID account needed)
- **Email / password** — `test@sundhed.dk` / `password`

---

## 📜 Available Scripts

| Command              | Description                              |
|------------------------|-------------------------------------------|
| `npm run dev`          | Start the dev server with hot reload      |
| `npm run build`        | Production build                          |
| `npm run start`        | Run the production build locally          |
| `npm run lint`         | Run ESLint                                |
| `npm run type-check`   | Run `tsc --noEmit` for type errors only   |

---

## 🌐 Internationalisation

Routing is locale-prefixed for everything except the default:

- `/` → Danish (default)
- `/en` → English
- `/en/telehealth` → English telehealth page

Translation strings live in `src/messages/da.json` and `src/messages/en.json`. Add a new language by:

1. Creating `src/messages/<locale>.json` with the same keys
2. Adding the locale to the `locales` array in `src/lib/i18n.ts`

---

## 🔐 Authentication Notes

This project uses NextAuth's `CredentialsProvider` for **both** flows:

- A standard email/password provider backed by an in-memory mock user list (`src/app/api/auth/nextauth/route.ts`)
- A **mocked MitID provider** that accepts a hardcoded token (`mock-mitid-token`) to simulate a successful broker callback

**This is intentionally insecure and for demonstration only.** Passwords are stored in plaintext in the mock array and the MitID flow does no real identity verification.

---

## 🏭 Replacing the mocks for production

Before shipping anything resembling this for real patients, you would need to:

1. **Real MitID integration** — Register a broker integration with [Digitaliseringsstyrelsen](https://www.mitid.dk) and replace the mocked `CredentialsProvider` with a proper OAuth2/OIDC provider pointed at the MitID broker (pre-prod: `pp.mitid.dk`).
2. **A real database** — Replace everything in `src/data/*.ts` with queries to Postgres/MySQL via Prisma, Drizzle, or similar, scoped to the authenticated patient's ID.
3. **Password hashing** — Use bcrypt/argon2 for any password-based auth path; never store plaintext.
4. **HIPAA/GDPR-grade infrastructure** — encrypted storage at rest, audit logging, signed BAAs with any third-party processor, and a real legal/compliance review — this repo's GDPR badges are illustrative, not a compliance certification.
5. **Real video infrastructure** — Swap the booking modal's "video link" placeholder for a real WebRTC/Daily.co/Twilio Video integration.
6. **Real QR check-in** — Generate signed, single-use tokens server-side (e.g. HMAC-signed, stored in Redis with a TTL) instead of the client-generated mock tokens in `LocationsClient.tsx` / `DashboardClient.tsx`.
7. **Icons & OG image** — `public/` currently only has a `site.webmanifest`; add real `favicon.ico`, `apple-touch-icon.png`, and `og-image.png` referenced in `src/app/layout.tsx`.

---

## ♿ Accessibility

This project targets **WCAG 2.1 AA** throughout:

- Skip-to-content link on every page (`.skip-link` in `globals.css`)
- Visible focus rings via `:focus-visible`, never suppressed
- Semantic landmarks (`header`, `main`, `footer`, `nav`) and heading hierarchy
- `aria-live` regions for dynamic content (search results, booking confirmations)
- Accessible data tables with `<caption>` and `<th scope="col">`
- Color contrast checked against the Nordic palette (no info conveyed by color alone — status dots are paired with text)
- `prefers-reduced-motion` respected globally

If you find an accessibility gap, please open an issue.

---

## 🚢 Deployment

This is a standard Next.js 14 App Router project — deploy it anywhere Next.js runs:

### Vercel (recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push this repo to GitHub (see below)
2. Import it at [vercel.com/new](https://vercel.com/new)
3. Add the environment variables from `.env.example` in the Vercel project settings
4. Deploy

### Self-hosted

```bash
npm run build
npm run start
```

---

## 📤 Pushing this repo to GitHub

If you're setting this up fresh:

```bash
git init
git add .
git commit -m "Initial commit — SundhedDK"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

> `.env.local` is gitignored by default — only the safe `.env.example` template is committed. Double-check `git status` before your first push if you ever paste real secrets into `.env.local`.

---

## 🤝 Contributing

This started as a design/engineering reference project. Issues and PRs that improve accessibility, fix bugs, or extend the mock data layer are welcome.

---

## 📄 License

This is a demo/portfolio project. No formal license is attached — ask before reusing the branding or content in a commercial healthcare product. The code patterns themselves (Next.js structure, NextAuth setup, i18n config) are free to learn from and adapt.

---

## 🙏 Acknowledgements

- Design language inspired by Danish/Nordic public-service digital design conventions
- Built with [Next.js](https://nextjs.org/), [Tailwind CSS](https://tailwindcss.com/), [next-intl](https://next-intl-docs.vercel.app/), and [NextAuth.js](https://next-auth.js.org/)
