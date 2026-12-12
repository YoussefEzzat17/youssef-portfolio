import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { MotionService } from '../../core/services/motion.service';

/**
 * Interactive robot scene from the Spline community (used in the 21st.dev "Spline
 * Scene" demo). It follows the cursor by itself. Swap this for a copy remixed into
 * your own Spline account so the site does not depend on someone else's file.
 */
const SPLINE_SCENE = 'https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode';

/**
 * Set to false to give phones the still image of the robot instead of the live 3D scene.
 * The scene is the heaviest thing on the page (about 2 MB plus a WebGL context), and some
 * phones' browsers kill the tab when the page gets too heavy.
 */
const SPLINE_ON_PHONES = false;

/** Marks "a Spline start is in progress". If it is still there on the next load, the tab was killed. */
const SPLINE_GUARD = 'spline-attempt';

function isPhone(): boolean {
  return window.matchMedia('(hover: none) and (pointer: coarse)').matches && window.innerWidth < 1024;
}

/**
 * Spline is about 2 MB, so it stays off when the visitor asks for less motion or data
 * (reduced motion, Save-Data, a 2g connection, very little memory), when the previous
 * try in this tab never finished (the browser killed the page: see SPLINE_GUARD), and on
 * phones if SPLINE_ON_PHONES is off. They get the poster image of the same robot instead,
 * so the hero looks the same either way.
 */
function canUseSpline(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!SPLINE_ON_PHONES && isPhone()) return false;
  try {
    if (sessionStorage.getItem(SPLINE_GUARD)) return false;
  } catch {
    // Storage can be blocked: carry on without the guard.
  }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  // effectiveType is only an estimate: Chrome reports "3g" on ordinary desktop connections, so only
  // an explicit Save-Data request or a real 2g link turns the live robot off.
  if (nav.connection?.saveData || /(^|slow-)2g$/.test(nav.connection?.effectiveType ?? '')) return false;
  return (nav.deviceMemory ?? 4) >= 2;
}

/**
 * The Spline runtime is shipped as-is (copied from node_modules by angular.json) and
 * imported by URL. Bundled by the Angular build, it loses the helper modules it loads
 * at run time (process.js, bevel.js), and the scene renders but never animates.
 */
const SPLINE_RUNTIME = '/vendor/spline/runtime.js';

interface SplineApp {
  load(url: string): Promise<void>;
  dispose(): void;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [ButtonComponent],
  template: `
    <section id="home" #hero class="hero relative">
      <div class="hero-stage relative min-h-[100svh] overflow-hidden">
        <div class="hero-grid container mx-auto px-6 relative z-10">
          <!-- Left: who and what -->
          <div #copy>
            <div class="hero-copy">
              <h1 class="hero-name font-display font-bold text-text-main">Youssef Ezzat</h1>
              <p class="hero-role font-display font-semibold text-text-main">
                Frontend Developer <span class="text-primary-600 dark:text-primary-400">· Angular</span>
              </p>
              <p class="hero-lede text-text-muted">
                Building fast, scalable, and pixel-perfect user interfaces. Focused on performance,
                clean code, and seamless user experience.
              </p>
              <div class="flex flex-col sm:flex-row gap-3 mb-7">
                <app-button variant="primary" size="lg" (click)="scrollTo('#projects')">
                  View Projects
                  <svg class="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                  </svg>
                </app-button>
                <app-button variant="outline" size="lg" (click)="downloadCV()">
                  Download CV
                  <svg class="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    ></path>
                  </svg>
                </app-button>
              </div>
              <p class="hero-status text-text-muted">
                <span class="hero-status__dot" aria-hidden="true"></span>
                Available for freelance &amp; full-time
              </p>
            </div>
          </div>

          <!-- Right (under the text on narrow screens): the live Spline robot, alone. Only when it
               cannot run (reduced motion, Save-Data, slow connection, failed load) a still image
               of the same robot stands in. The canvas must stay a plain grid child here: nested
               inside an animated or container-sized wrapper the scene renders but never moves. -->
          <div #splineWrap class="robot-spline" aria-hidden="true">
            @if (poster()) {
              <img
                class="robot-poster"
                src="img/hero/robot-1000.webp"
                srcset="img/hero/robot-560.webp 560w, img/hero/robot-1000.webp 1000w"
                sizes="(min-width: 1024px) 38rem, 90vw"
                width="1000"
                height="1031"
                alt=""
                fetchpriority="high"
                decoding="async"
              />
            }
            <canvas #splineCanvas [class.is-ready]="splineReady()"></canvas>
          </div>
        </div>

        <!-- Revealed in the gap when the robot splits open -->
        <p #reveal class="hero-reveal font-display" aria-hidden="true">Clean, fast, pixel-perfect.</p>

        <button #cue type="button" class="hero-cue" (click)="scrollTo('#about')" aria-label="Scroll to About">
          <span class="hero-cue__label">Scroll</span>
          <span class="hero-cue__line" aria-hidden="true"></span>
        </button>
      </div>
    </section>
  `,
  styles: `
    /* Wide screens: the room the pinned scroll scene scrolls through is reserved here, in CSS,
       so the sections below already sit where they will be when the motion code arrives
       (ScrollTrigger runs with pinSpacing off there). Otherwise About jumps down on load. */
    @media (prefers-reduced-motion: no-preference) and (min-width: 1024px),
      (prefers-reduced-motion: no-preference) and (min-width: 700px) and (orientation: landscape) {
      :host {
        display: block;
        padding-bottom: 110vh;
      }
    }

    .hero-stage {
      display: flex;
      align-items: stretch;
    }

    .hero-grid {
      display: grid;
      /* minmax(0, ...): the robot box is wider than the screen on phones and must not stretch the column */
      grid-template-columns: minmax(0, 1fr);
      align-items: center;
      gap: 3rem;
      padding-top: 7rem;
      padding-bottom: 5rem;
      min-height: 100svh;
    }

    /* Type scales with the width of the left column; the name stays on one line. */
    .hero-name {
      font-size: clamp(3rem, 6vw, 6.5rem);
      line-height: 1;
      letter-spacing: -0.035em;
      white-space: nowrap;
      margin-bottom: 1.5rem;
    }

    .hero-role {
      font-size: clamp(1.5rem, 2.4vw, 2.375rem);
      line-height: 1.2;
      margin-bottom: 1rem;
    }

    .hero-lede {
      max-width: 32em;
      font-size: clamp(1.125rem, 1.5vw, 1.5rem);
      line-height: 1.6;
      margin-bottom: 2.25rem;
    }

    /* Entrances use fill-mode backwards and sit on wrappers the scroll scene never
       touches, so GSAP always measures clean values. */
    .hero-copy {
      animation: hero-rise-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) backwards;
    }

    @keyframes hero-rise-in {
      from {
        opacity: 0;
        translate: 0 36px;
      }
      to {
        opacity: 1;
        translate: 0 0;
      }
    }

    /* Hold the entrance until the logo intro hands over (see IntroComponent). */
    :host-context(html.intro-running) .hero-copy,
    :host-context(html.intro-running) .robot-poster {
      animation-play-state: paused;
    }

    .hero-status {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
      font-size: clamp(1rem, 1.15vw, 1.125rem);
    }

    .hero-status__dot {
      width: 8px;
      height: 8px;
      border-radius: 9999px;
      background: #22c55e;
      box-shadow: 0 0 0 4px rgb(34 197 94 / 0.18);
    }

    /* ── Robot ── */
    /* The scene crops the robot's legs at its own bottom edge, so that edge is the bottom
       of the hero: the robot stands on it. The box overlaps the hero's bottom padding
       (5rem) by exactly that much, and no more, or the hero would outgrow the screen and
       push the scroll cue out. */
    .robot-spline {
      --gap: 0%;
      --fade: 0%;
      position: relative;
      z-index: 1;
      justify-self: center;
      align-self: end;
      width: min(118vw, 36rem, calc(100svh * 1.05));
      aspect-ratio: 0.97;
      margin-top: -2.5rem;
      margin-bottom: -5rem;
      transform-origin: 50% 100%;
      pointer-events: none;
    }

    .robot-poster {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      animation: hero-rise-in 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.15s backwards;
    }

    /* The scene tracks the pointer from the whole window, so neither the canvas nor its
       wrapper needs pointer events (and the page scrolls freely over the robot). */
    .robot-spline canvas {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.4s ease;
    }

    .robot-spline canvas.is-ready {
      opacity: 1;
    }

    .hero-reveal {
      position: absolute;
      left: 50%;
      top: 50%;
      translate: -50% -50%;
      z-index: 0;
      margin: 0;
      width: max-content;
      font-size: clamp(2rem, 4.5vw, 4rem);
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--text-main);
      opacity: 0;
      pointer-events: none;
    }

    /* ── Scroll cue ── */
    .hero-cue {
      position: absolute;
      left: 50%;
      bottom: 1.5rem;
      translate: -50% 0;
      z-index: 10;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.6rem;
      padding: 0.5rem;
      color: var(--text-muted);
      border-radius: 8px;
    }

    .hero-cue__label {
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.18em;
      text-transform: uppercase;
    }

    .hero-cue__line {
      position: relative;
      width: 1px;
      height: 44px;
      overflow: hidden;
      background: var(--border-main);
    }

    .hero-cue__line::after {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--primary-500);
      transform-origin: top;
      animation: hero-cue 2.2s cubic-bezier(0.65, 0, 0.35, 1) infinite;
    }

    @keyframes hero-cue {
      0% {
        transform: scaleY(0);
        transform-origin: top;
      }
      45% {
        transform: scaleY(1);
        transform-origin: top;
      }
      55% {
        transform: scaleY(1);
        transform-origin: bottom;
      }
      100% {
        transform: scaleY(0);
        transform-origin: bottom;
      }
    }

    /* Copy left, robot right: desktops, and landscape tablets or short windows too,
       where a stacked layout would push the robot below the fold. The robot is out of the
       grid, anchored to the hero's bottom edge and as tall as the screen allows (up to the
       navbar), centred on the right-hand side. It may spill over the copy column's empty
       margin: it ignores the pointer. The grid stops being positioned so the robot is placed
       against the hero itself, not the centred container. */
    @media (min-width: 1024px), (min-width: 700px) and (orientation: landscape) {
      .hero-grid {
        position: static;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: clamp(2rem, 4vw, 4rem);
      }

      .robot-spline {
        --rw: min(calc((100svh - 4.5rem) * 0.97), 56vw);
        position: absolute;
        left: 72%;
        bottom: 0;
        width: var(--rw);
        margin: 0 0 0 calc(var(--rw) / -2);
        /* The mask opens a gap down the middle on scroll (the robot splits open) and, as the
           robot rises off the bottom edge, fades the scene's cut-off legs. */
        -webkit-mask-image:
          linear-gradient(
            to right,
            #000 calc(50% - var(--gap)),
            transparent calc(50% - var(--gap)),
            transparent calc(50% + var(--gap)),
            #000 calc(50% + var(--gap))
          ),
          linear-gradient(to bottom, #000 calc(100% - var(--fade)), transparent);
        -webkit-mask-composite: source-in;
        mask-image:
          linear-gradient(
            to right,
            #000 calc(50% - var(--gap)),
            transparent calc(50% - var(--gap)),
            transparent calc(50% + var(--gap)),
            #000 calc(50% + var(--gap))
          ),
          linear-gradient(to bottom, #000 calc(100% - var(--fade)), transparent);
        mask-composite: intersect;
      }
    }

    @media (max-width: 1023px) {
      .hero-cue {
        display: none;
      }
    }

    /* Portrait tablets and phones: the robot sits under the text, so keep the text
       compact enough that the robot starts well inside the first screen. */
    @media (max-width: 1023px) and (orientation: portrait), (max-width: 699px) {
      .hero-grid {
        padding-top: 6rem;
        gap: 1.5rem;
      }

      .hero-reveal {
        top: 50svh;
        width: 88vw;
        max-width: max-content;
        text-align: center;
      }
    }

    @media (min-width: 640px) and (max-width: 1023px) and (orientation: portrait) {
      .robot-spline {
        width: min(100vw, 40rem);
      }
    }

    @media (max-width: 639px) {
      .hero-role {
        font-size: 1.375rem;
        margin-bottom: 0.75rem;
      }

      .hero-lede {
        font-size: 1rem;
        margin-bottom: 1.5rem;
      }

      .hero-name {
        margin-bottom: 1rem;
      }
    }
  `,
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  private motion = inject(MotionService);
  private ngZone = inject(NgZone);
  private hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private copy = viewChild.required<ElementRef<HTMLElement>>('copy');
  private reveal = viewChild.required<ElementRef<HTMLElement>>('reveal');
  private cue = viewChild.required<ElementRef<HTMLElement>>('cue');
  private splineWrap = viewChild.required<ElementRef<HTMLElement>>('splineWrap');
  private splineCanvas = viewChild.required<ElementRef<HTMLCanvasElement>>('splineCanvas');
  private spline?: SplineApp;
  private stopSplineWatch?: () => void;

  /** True once the live Spline scene has loaded and faded in. */
  readonly splineReady = signal(false);
  /** A still image of the robot, only for visits where the live scene cannot run or failed. */
  readonly poster = signal(typeof window !== 'undefined' && !canUseSpline());
  private revertScene?: () => void;
  private destroyed = false;

  ngAfterViewInit() {
    if (typeof window === 'undefined') return;
    this.motion.whenReady().then((kit) => {
      if (!kit || this.destroyed) return;
      this.buildScene(kit.gsap);
    });
    if (canUseSpline()) this.ngZone.runOutsideAngular(() => this.loadSpline());
  }

  ngOnDestroy() {
    this.destroyed = true;
    this.revertScene?.();
    this.stopSplineWatch?.();
    this.spline?.dispose();
    this.restorePixelRatio?.();
  }

  private restorePixelRatio?: () => void;

  /** Makes the page report a lower devicePixelRatio, which is what the Spline runtime sizes its canvas by. */
  private capPixelRatio(max: number) {
    const original = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
    const real = window.devicePixelRatio;
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => Math.min(real, max) });
    this.restorePixelRatio = () => {
      if (original) Object.defineProperty(window, 'devicePixelRatio', original);
      else delete (window as { devicePixelRatio?: number }).devicePixelRatio;
    };
  }

  scrollTo(id: string) {
    this.motion.scrollTo(id);
  }

  downloadCV() {
    const link = document.createElement('a');
    link.href = 'Youssef-Ezzat.pdf';
    link.download = 'Youssef-Ezzat-CV.pdf';
    link.click();
  }

  /**
   * Loads the live Spline robot (about 2 MB with its engine). It starts once the page has
   * loaded, the logo intro has handed over and the browser is idle: before that the page's
   * own first paint (and Lighthouse's LCP) would be sharing the network and the main thread
   * with the engine. It fades in with the scene's own opening zoom (a close-up that eases
   * back) and is the only robot on the page.
   */
  private async loadSpline() {
    if (document.readyState !== 'complete') {
      await new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
    }
    await this.introFinished();
    await new Promise<void>((resolve) =>
      'requestIdleCallback' in window ? requestIdleCallback(() => resolve(), { timeout: 600 }) : setTimeout(resolve, 300),
    );
    if (this.destroyed) return;

    // Raise the guard now; it comes down once the scene has run for a while, or when the page
    // is left normally. A killed tab never gets to do either, so the next load skips Spline.
    const lower = () => {
      try {
        sessionStorage.removeItem(SPLINE_GUARD);
      } catch {
        // ignore
      }
    };
    try {
      sessionStorage.setItem(SPLINE_GUARD, '1');
    } catch {
      // ignore
    }
    window.addEventListener('pagehide', lower, { once: true });

    // Phones draw the canvas at 3x; the scene looks the same at 1.5x with a quarter of the memory.
    if (isPhone()) this.capPixelRatio(1.5);

    try {
      const runtime: { Application: new (canvas: HTMLCanvasElement) => SplineApp } = await import(
        /* @vite-ignore */ SPLINE_RUNTIME
      );
      const app = new runtime.Application(this.splineCanvas().nativeElement);
      await app.load(SPLINE_SCENE);
      if (this.destroyed) {
        app.dispose();
        return;
      }
      this.spline = app;
    } catch {
      lower();
      this.ngZone.run(() => this.poster.set(true));
      return;
    }
    this.ngZone.run(() => this.splineReady.set(true));
    setTimeout(lower, 8000);

    // The scene follows pointer moves made on its canvas, but the canvas ignores the
    // pointer (so the page scrolls over it). Hand it every real move on the page, so
    // the robot watches the cursor wherever it is. Not bubbling, so it cannot loop.
    const canvas = this.splineCanvas().nativeElement;
    let lastReal = 0;
    const send = (clientX: number, clientY: number, source?: PointerEvent) =>
      canvas.dispatchEvent(
        new PointerEvent('pointermove', {
          clientX,
          clientY,
          screenX: source?.screenX ?? clientX,
          screenY: source?.screenY ?? clientY,
          pointerId: source?.pointerId ?? 1,
          pointerType: source?.pointerType ?? 'mouse',
          isPrimary: source?.isPrimary ?? true,
        }),
      );
    const forward = (event: PointerEvent) => {
      if (!event.isTrusted) return;
      lastReal = performance.now();
      send(event.clientX, event.clientY, event);
    };
    window.addEventListener('pointermove', forward, { passive: true });

    // The scene is never stopped (that replays its opening zoom); in auto render mode it
    // only draws when something changes. The observer just pauses the look-around.
    const wrap = this.splineWrap().nativeElement;
    let onScreen = true;
    const observer = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
    observer.observe(wrap);

    // A touch screen has no cursor to follow, so the robot looks around on its own: a
    // slow path across the screen, handed to the scene as if a mouse drew it. It yields
    // to a real finger for a couple of seconds, and sleeps while the robot is off screen.
    let frame = 0;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let sent = 0;
      const wander = (time: number) => {
        frame = requestAnimationFrame(wander);
        if (!onScreen || time - sent < 33 || performance.now() - lastReal < 2500) return;
        sent = time;
        const box = wrap.getBoundingClientRect();
        send(
          box.left + box.width / 2 + Math.sin(time * 0.0007) * window.innerWidth * 0.5,
          box.top + box.height * 0.3 + Math.cos(time * 0.0005) * window.innerHeight * 0.3,
        );
      };
      frame = requestAnimationFrame(wander);
    }

    this.stopSplineWatch = () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', forward);
    };
  }

  /** Resolves once the logo intro has handed over (immediately if it is not running). */
  private introFinished(): Promise<void> {
    const root = document.documentElement;
    if (!root.classList.contains('intro-running')) return Promise.resolve();
    return new Promise((resolve) => {
      const observer = new MutationObserver(() => {
        if (!root.classList.contains('intro-running')) {
          observer.disconnect();
          resolve();
        }
      });
      observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    });
  }

  /**
   * Scroll scene, pinned for most of a screen: the copy slides off, the robot rises
   * clear of the bottom edge (and its cut-off legs fade), then splits down the middle
   * (a gap opens in its mask) to reveal the line behind it, which stays until About
   * scrolls in. Wide screens slide the copy left and centre the robot; narrow ones, where
   * the robot sits under the text, slide the copy up and lift the robot to the middle of
   * the screen. matchMedia rebuilds it when the layout changes.
   */
  private buildScene(gsap: typeof import('gsap').gsap) {
    const hero = this.hero().nativeElement;
    const robot = this.splineWrap().nativeElement;
    const mm = gsap.matchMedia(hero);

    mm.add(
      {
        wide: '(min-width: 1024px), (min-width: 700px) and (orientation: landscape)',
        narrow: '(max-width: 1023px) and (orientation: portrait), (max-width: 699px)',
      },
      (context) => {
        const wide = !!context.conditions?.['wide'];
        // How far the robot must travel to sit in the middle of the stage.
        const toCentre = () => {
          const box = robot.getBoundingClientRect();
          return window.innerWidth / 2 - (box.left + box.width / 2);
        };
        // Narrow: the hero is taller than the screen, so the robot (which stands on the hero's
        // bottom edge) starts partly below the fold. Lift it until that edge is the bottom of the
        // screen. Its cut-off legs stay out of sight there, with no mask needed to hide them.
        const lift = () => -Math.max(0, hero.offsetHeight - window.innerHeight);
        // Narrow: once the pin lets go, the hero's empty lower half would still scroll past before
        // About arrives. Pull About up by that blank tail, measured from the line behind the robot
        // (centred at 50svh), so the line leaves the screen and About follows right behind it.
        const reveal = this.reveal().nativeElement;
        if (!wide) {
          const tail = hero.offsetHeight - (window.innerHeight * 0.5 + reveal.offsetHeight / 2);
          hero.style.marginBottom = `-${Math.max(0, Math.round(tail - 40))}px`;
        }

        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: wide ? '+=110%' : '+=100%',
            scrub: 0.6,
            pin: true,
            pinSpacing: !wide,
            invalidateOnRefresh: true,
          },
        });

        // Explicit starts on every axis: GSAP must not fold any live CSS value into its own.
        timeline
          .fromTo(
            this.copy().nativeElement,
            { x: 0, y: 0, opacity: 1 },
            wide ? { x: -90, opacity: 0, duration: 0.3 } : { y: -90, opacity: 0, duration: 0.3 },
            0,
          )
          .fromTo(this.cue().nativeElement, { opacity: 1 }, { opacity: 0, duration: 0.15 }, 0)
          .fromTo(
            robot,
            wide ? { x: 0, y: 0, scale: 1, '--fade': '0%' } : { y: 0, scale: 1 },
            wide
              ? { x: toCentre, y: () => -window.innerHeight * 0.04, scale: 1.05, '--fade': '20%', duration: 0.4, ease: 'power2.inOut' }
              : { y: lift, scale: 1.06, duration: 0.45, ease: 'power2.inOut' },
            0,
          );
        // Wide: the robot splits down the middle (a mask opens). Phones skip the mask, which
        // would repaint a large WebGL layer every frame: the robot rises, then flies toward you
        // and fades out, which shows the line behind it just the same.
        if (wide) timeline.fromTo(robot, { '--gap': '0%' }, { '--gap': '55%', duration: 0.5, ease: 'power2.in' }, 0.45);
        else timeline.fromTo(robot, { opacity: 1, scale: 1.06 }, { opacity: 0, scale: 1.3, duration: 0.4, ease: 'power2.in' }, 0.5);
        timeline
          .fromTo(reveal, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3 }, 0.6);

        return () => {
          hero.style.marginBottom = '';
        };
      },
    );

    this.revertScene = () => mm.revert();
  }
}
