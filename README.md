# Youssef Ezzat | Portfolio

Personal portfolio of a Frontend Developer (Angular). Live: **https://youssef-ezzat.vercel.app**

A scroll-driven single page: a pinned hero with a live 3D robot, a 3D skills carousel, a pinned project showcase with a three-phone spotlight, a timeline, and a contact form. One extra page, [`/work/angular-lab`](https://youssef-ezzat.vercel.app/work/angular-lab), is a case study of my largest project.

## Numbers

| | Desktop | Mobile |
| --- | --- | --- |
| Lighthouse performance | 98–100 | 88–91 |
| Accessibility / Best practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 |
| Cumulative layout shift | 0 | 0 |
| Total blocking time | 0 ms | ~10–60 ms |

Measured with Lighthouse (simulated throttling) on the production build.

## Stack

Angular 21 (standalone components, signals) · Tailwind CSS 3 · GSAP + ScrollTrigger · Lenis (desktop) · Spline runtime (self-hosted) · tsParticles · Resend (through a Vercel Function) · deployed on Vercel.

## Decisions worth knowing

- **Motion is an enhancement.** Scroll scenes start after first paint and idle; reduced motion, Save-Data and very low memory get a still page with the same content.
- **The 3D robot is guarded.** It starts after the intro and an idle slot, caps its canvas size, and is not loaded on phones at all (a crash guard in `sessionStorage` also skips it after a killed tab).
- **No layout shift.** Pinned scenes reserve their scroll room in CSS before the motion code arrives.
- **Self-hosted everything on the critical path:** fonts, skill icons and the Spline runtime, with long-lived cache headers (`vercel.json`).
- **Accessibility:** skip link, named controls, visible focus, real headings, screen-reader text where animation splits words.
- **Security headers** and a strict `frame-ancestors` policy are set in `vercel.json`.

## Run it

```bash
npm install
npm start          # dev server on http://localhost:4200
npm test           # unit tests (Vitest)
npm run build      # production build in dist/portfolio/browser
```

The contact form posts to `api/contact.js` (a Vercel Function) which sends the mail with Resend. Set `RESEND_API_KEY` in Vercel (optionally `CONTACT_TO` and `CONTACT_FROM`); the key never reaches the browser. The function validates the fields, drops bot posts (a hidden honeypot field), limits messages per IP and only accepts the site's own origin.
