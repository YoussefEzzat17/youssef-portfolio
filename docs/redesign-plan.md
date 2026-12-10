# Scroll and UI redesign plan

Branch: `feat/scroll-motion-redesign` (from `main` at `8e298f2`).

Reference: premotio.com. We take its scroll ideas and mechanics, not its branding.
The portfolio keeps its own colours, fonts, copy and both themes (dark stays the default).

## Performance budget

| Metric | Budget |
| --- | --- |
| Extra JS for motion | about 45 KB gzip (GSAP + ScrollTrigger + Lenis), loaded after first paint |
| Loader screen | none, content shows immediately |
| LCP (desktop) | under 2 s |
| CLS | 0 |
| Scroll | 60 fps on an ordinary laptop |
| Mobile | lighter version: no heavy pinning, no smooth-scroll library |
| Reduced motion | no pinning or scrubbing, short fades only |

No Three.js and no shaders. Every 3D effect uses CSS 3D transforms on the WebP images we already ship.

## Phases

| Phase | Scope | Premotio idea it uses |
| --- | --- | --- |
| 0. Foundation | Audit fixes (contrast, heading order, unused providers, fonts, OG image), `MotionService` (lazy GSAP + ScrollTrigger + Lenis, outside NgZone, desktop and reduced-motion rules), scroll progress ruler, reveal directive fix | Side scroll ruler, smooth scroll |
| 1. Hero | Name splits apart on scroll, project shots float through depth, no eyebrow label | Split headline, cards flying in depth |
| 2. Projects | Sticky index of project names with a moving arrow and swapping previews, then an Angular Lab spotlight where a phone frame grows into a desktop screen while the shots change | Sticky index list, phone to big screen |
| 3. Skills | 3D ring of technology icons that turns with scroll (horizontal swipe on mobile) | 3D ring |
| 4. Experience and Contact | Pinned card with steps (bank, ITI, university) lighting up in order; contact opens with short chat bubbles that appear on scroll, then the form | Pinned screen with steps, chat that types itself |
| 5. Polish and ship | Lighthouse before and after, real phone, Safari and Firefox, motion capture review, merge | |

Each phase lands as its own commit on this branch so any phase can be reverted alone.

## Assets

- Angular Lab screenshots, phone (390 px wide) and desktop (1280 px wide), captured from https://angular-lab-omega.vercel.app/ and stored as WebP in `public/img/angular-lab/`.

## Status (end of phase 5)

What shipped differs from the first plan in a few places, on purpose:

- Hero: a single Spline robot (no CSS robot, no poster behind it), full height on desktop, under the text on phones, with its own pinned scroll scene on both. A still image stands in only when the scene cannot run (reduced motion, Save-Data, slow connection, failed load). The scene is never `stop()`ed: that replays its opening zoom.
- Projects: the pinned index and the Angular Lab spotlight run on phones too (`gsap.matchMedia`), with the heading, a line of explanation and a note per screen pinned beside the device.
- Skills: three rings placed by script (not CSS 3D) that turn by themselves and sweep faster on scroll; reduced motion gets a plain list.
- Experience: the classic zigzag timeline came back (the pinned-steps version was dropped), with a colour-filling line, stops that light up and cards that slide in from their own side.
- Contact: chat bubbles; the section is not pinned because of the form and the phone keyboard.

Lighthouse (local build, simulated throttling): desktop 98 / 100 / 100 / 100, mobile 91 / 100 / 100 / 100 (performance, accessibility, best practices, SEO). Mobile LCP is 3.5 s, mostly the logo intro; Spline starts only after the intro and an idle slot, because starting it earlier pushed mobile LCP to 15 s. Desktop CLS is 0.085, from the hero's pin spacer arriving after the motion stack loads.

Not done: Safari and Firefox, and a real phone (only headless Chrome and the Chrome device toolbar were used); the Inter decision (kept); the Spline scene still lives on someone else's Spline account (see `SPLINE_SCENE` in `hero.component.ts`).
