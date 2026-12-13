<div align="center">

# ✦ Youssef Ezzat — Portfolio

**A fast, scroll-driven personal portfolio for a Frontend Developer (Angular), with a live 3D hero, pinned project showcase, and a full case-study page.**

[![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-88CE02?style=for-the-badge&logo=greensock&logoColor=white)](https://gsap.com)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://youssef-ezzat.vercel.app)

[🌐 **Live site**](https://youssef-ezzat.vercel.app) · [📖 **Case study: Angular Lab**](https://youssef-ezzat.vercel.app/work/angular-lab) · [💼 LinkedIn](https://www.linkedin.com/in/youssef-ezzat17/) · [🐱 GitHub](https://github.com/YoussefEzzat17)

![Hero, dark mode](docs/screenshots/hero-dark.webp)

</div>

---

## 📋 Table of contents

1. [Overview](#-overview)
2. [Screenshots](#-screenshots)
3. [Performance](#-performance)
4. [Features](#-features)
5. [Tech stack](#-tech-stack)
6. [Design decisions](#-design-decisions)
7. [Contact form](#-contact-form)
8. [Project structure](#-project-structure)
9. [Getting started](#-getting-started)
10. [Deployment](#-deployment)
11. [Author](#-author)

---

## 🌟 Overview

A single-page portfolio built with **Angular 21 standalone components and signals**. The page is one continuous scroll: a pinned hero with a live 3D robot, an About story, a 3D skills carousel, a pinned project showcase, a career timeline, and a contact form. One extra page, [`/work/angular-lab`](https://youssef-ezzat.vercel.app/work/angular-lab), is a long-form case study of the largest project.

Motion is treated as an **enhancement, not a requirement**. Every scroll scene waits for first paint, and visitors with reduced motion, Save-Data, or low memory get a still page with the same content.

---

## 🖼 Screenshots

| About | Skills |
|---|---|
| ![About](docs/screenshots/about.webp) | ![Skills](docs/screenshots/skills.webp) |
| **Featured work** | **Journey** |
| ![Projects](docs/screenshots/projects.webp) | ![Journey](docs/screenshots/journey.webp) |

| Contact | Light mode | Phone |
|---|---|---|
| ![Contact](docs/screenshots/contact.webp) | ![Hero, light mode](docs/screenshots/hero-light.webp) | <img src="docs/screenshots/mobile-hero.webp" alt="Phone hero" width="180"> |

---

## ⚡ Performance

| | Desktop | Mobile |
|---|:---:|:---:|
| Lighthouse performance | **98–100** | **88–91** |
| Accessibility / Best practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 |
| Cumulative layout shift | **0** | **0** |
| Total blocking time | 0 ms | ~10–60 ms |

Measured with Lighthouse (simulated throttling) on the production build.

---

## ✨ Features

### Experience
| Feature | Details |
|---|---|
| **Live 3D hero** | A Spline robot that follows the mouse, loaded after the intro and an idle slot, canvas size capped |
| **Pinned scroll scenes** | GSAP ScrollTrigger scenes for the hero, About, and project showcase |
| **Smooth scrolling** | Lenis on desktop only; phones keep native scrolling |
| **Logo intro** | Plays once per browser session, skipped for reduced-motion users |
| **Scroll ruler** | On wide screens, a measuring-tape strip replaces the scrollbar: click to jump, drag to scrub, hover to see section names |
| **Magnetic buttons & reveal-on-scroll** | Small reusable directives (`appMagnetic`, `appReveal`) |

### Sections
| Section | What it shows |
|---|---|
| **Hero** | Name, role, CTAs (View Projects, Download CV), availability line, live 3D robot |
| **About** | Bio, portrait, quick stats |
| **Skills** | A 3D carousel of 30 technology icons in three rows: Frontend · Backend and tools · Data, testing and process |
| **Featured work** | Pinned showcase of 5 projects: Yummy Food App, Movie App, Angular Lab (with a three-phone spotlight), VueStock Dashboard, Hospital UI/UX Redesign |
| **Journey** | Timeline: Frontend Developer at Suez Canal Bank, ITI scholarship, Ain Shams University graduate, with certificate links |
| **Contact** | Validated form, social links with preview cards, direct email |
| **Case study** | `/work/angular-lab`: problem, decisions, results, screenshots, numbers from the real repo |

### Theming
- **Dark / light mode** and **3 color themes** (blue, purple, green) switchable at runtime, persisted in `localStorage`.
- All colors are CSS custom properties (`--primary-*`, `--bg-*`, `--text-*`), so one switch restyles everything.

### Quality
- **SEO:** canonical URL, Open Graph and Twitter share card, JSON-LD (`Person`), `sitemap.xml`, `robots.txt`, web manifest, per-page titles.
- **Accessibility:** skip link, named controls, visible focus, real heading structure, screen-reader text where animation splits words.
- **404 view** for unknown paths, marked `noindex`.
- **Analytics:** Vercel Analytics and Speed Insights, loaded after the page is idle so they never compete with the first paint.

---

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| **Framework** | Angular 21: standalone components, signals, built-in control flow |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 3, CSS custom properties, `backdrop-filter`, `color-mix()` |
| **Motion** | GSAP + ScrollTrigger (`matchMedia` for wide/narrow scenes), Lenis |
| **3D** | Spline runtime, self-hosted at `/vendor/spline` |
| **Particles** | tsParticles (slim) |
| **Contact backend** | Vercel Function (`api/contact.js`) + Resend |
| **Hosting** | Vercel, with cache and security headers in `vercel.json` |
| **Tests** | Angular unit-test builder (Vitest) |

---

## 🧠 Design decisions

- **Motion is an enhancement.** Scroll scenes start after first paint and idle. Reduced motion, Save-Data, and very low memory get a still page with the same content.
- **The 3D robot is guarded.** It is not loaded on phones at all. A crash guard in `sessionStorage` skips it after a killed tab, and only Save-Data or a real 2G link turns it off on desktop.
- **Zero layout shift.** Pinned scenes reserve their scroll room in CSS before the motion code arrives.
- **Self-hosted critical path.** Fonts, skill icons, and the Spline runtime are served from the same origin with long-lived cache headers.
- **Lazy icons.** Skill icons load only when the section is about to enter the viewport, which protects mobile LCP.
- **Security headers.** `X-Content-Type-Options`, `X-Frame-Options`, a strict `frame-ancestors` policy, `Referrer-Policy`, and `Permissions-Policy`.

---

## 📬 Contact form

The form posts to [`api/contact.js`](api/contact.js), a Vercel Function that sends the mail with **Resend**. The API key lives only on the server and never reaches the browser.

The function:
- validates every field and its length,
- drops bot posts silently through a hidden honeypot field,
- limits messages per IP (5 per 10 minutes),
- accepts requests only from the site's own origin,
- sets `reply_to` to the visitor, so replying goes straight to them.

**Environment variables (Vercel → Settings → Environment Variables):**

| Variable | Required | Purpose |
|---|:---:|---|
| `RESEND_API_KEY` | ✅ | Resend API key |
| `CONTACT_TO` | optional | Inbox that receives messages |
| `CONTACT_FROM` | optional | Sender address (defaults to Resend's onboarding sender until a domain is verified) |

---

## 🗂 Project structure

```
├── api/
│   └── contact.js                 ← Vercel Function: validation, rate limit, Resend
├── public/                        ← Self-hosted fonts, images, OG card, manifest, CV
├── docs/
│   └── screenshots/               ← Images used in this README
├── src/
│   ├── index.html                 ← Meta tags, JSON-LD, inline intro gate
│   ├── main.ts                    ← Bootstrap + deferred analytics
│   ├── styles.css                 ← Design tokens (theme colors) and global styles
│   └── app/
│       ├── app.ts                 ← Root: home / case study / 404 by path
│       ├── core/
│       │   ├── models/            ← Project model
│       │   └── services/
│       │       ├── theme.service.ts    ← Dark/light + color theme
│       │       ├── motion.service.ts   ← Lenis + scroll helpers
│       │       ├── seo.service.ts      ← Titles and meta per page
│       │       └── contact.service.ts  ← Posts to /api/contact
│       ├── features/
│       │   ├── navbar/  hero/  about/  skills/
│       │   ├── projects/  experience/  contact/  footer/
│       │   └── case-study/        ← /work/angular-lab page
│       └── shared/
│           ├── components/        ← button, modal, intro, scroll-ruler, section-divider
│           └── directives/        ← reveal, magnetic
├── angular.json                   ← Build config (copies the Spline runtime to /vendor)
├── tailwind.config.js
└── vercel.json                    ← Cache and security headers
```

---

## 🚀 Getting started

**Prerequisites:** Node.js 20.19+ (or 22+) and npm.

```bash
# 1. Clone
git clone https://github.com/YoussefEzzat17/youssef-portfolio.git
cd youssef-portfolio

# 2. Install
npm install

# 3. Run the dev server
npm start
```

Open **http://localhost:4200**.

| Command | Description |
|---|---|
| `npm start` | Dev server with hot reload |
| `npm run build` | Production build in `dist/portfolio/browser` |
| `npm run watch` | Development build in watch mode |
| `npm test` | Unit tests |

> The contact form calls `/api/contact`, which only exists on Vercel (or with `vercel dev`). On `npm start` the form shows an error state; everything else works.

---

## ☁️ Deployment

Pushing to `main` deploys automatically on Vercel. Set `RESEND_API_KEY` in the project's environment variables for the contact form to send mail.

---

## 👨‍💻 Author

<div align="center">

**Youssef Ezzat**
*Frontend Developer · Angular · TypeScript*

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/youssef-ezzat17/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/YoussefEzzat17)
[![Email](https://img.shields.io/badge/Email-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:ezzatyoussef79@gmail.com)

Made with ❤️ in Egypt

</div>
