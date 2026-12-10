import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { MotionService } from '../../core/services/motion.service';
import { HeroRobotComponent } from './hero-robot.component';

/**
 * Interactive robot scene from the Spline community (used in the 21st.dev "Spline
 * Scene" demo). It follows the cursor by itself. Swap this for a copy remixed into
 * your own Spline account so the site does not depend on someone else's file.
 */
const SPLINE_SCENE = 'https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode';

/** Spline is about 2 MB: only for desktop with a mouse, motion allowed, and a decent connection. */
function canUseSpline(): boolean {
  if (!window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !connection?.saveData && !/(^|slow-)(2g|3g)$/.test(connection?.effectiveType ?? '');
}

/**
 * The Spline runtime is shipped as-is (copied from node_modules by angular.json) and
 * imported by URL. Bundled by the Angular build, it loses the helper modules it loads
 * at run time (process.js, bevel.js), and the scene renders but never animates.
 */
const SPLINE_RUNTIME = '/vendor/spline/runtime.js';

interface SplineApp {
  load(url: string): Promise<void>;
  play(): void;
  stop(): void;
  dispose(): void;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [ButtonComponent, HeroRobotComponent],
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

          <!-- Desktop only: the Spline robot, loaded after the page settles. It shares the right-hand
               grid cell with the CSS robot (what phones, slow connections and reduced motion get).
               It must sit outside .hero-visual: nested in there the scene renders but never moves. -->
          <div #splineWrap class="robot-spline" [class.is-ready]="splineReady()" aria-hidden="true">
            <canvas #splineCanvas></canvas>
          </div>

          <!-- Right: a robot that watches the cursor; on scroll it splits down the middle -->
          <div class="hero-visual" aria-hidden="true">
            <div
              #rig
              class="robot-stage"
              [class.is-spline]="splineReady()"
              [class.awaiting-spline]="splinePlanned && !splineReady() && !splineFailed()"
            >
              <div #halfLeft class="robot-half robot-half--left"><app-hero-robot /></div>
              <div #halfRight class="robot-half robot-half--right"><app-hero-robot /></div>
            </div>
            <p #hint class="robot-hint">Move your cursor. It's watching.</p>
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
    .hero-stage {
      display: flex;
      align-items: stretch;
    }

    .hero-grid {
      display: grid;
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

    .hero-visual {
      animation: hero-rise-in 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.15s backwards;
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
    :host-context(html.intro-running) .hero-visual {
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
    .robot-stage {
      position: relative;
      width: min(100%, 24rem);
      aspect-ratio: 1;
      margin-inline: auto;
      container-type: inline-size;
      /* The robot is drawn in units of the stage width */
      --u: 1.75cqw;
    }

    /* Each half draws the whole robot clipped to its side; together they read as one. */
    .robot-half {
      position: absolute;
      inset: 0;
    }

    .robot-half--left {
      clip-path: inset(-20% 50% -20% -20%);
    }

    .robot-half--right {
      clip-path: inset(-20% -20% -20% 50%);
    }

    /* The Spline robot fades in over the CSS one once its scene is ready. The mask
       opens a gap down the middle on scroll, so it splits like the CSS robot does. */
    .robot-spline {
      --gap: 0%;
      display: none;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.9s ease;
      -webkit-mask-image: linear-gradient(
        to right,
        #000 calc(50% - var(--gap)),
        transparent calc(50% - var(--gap)),
        transparent calc(50% + var(--gap)),
        #000 calc(50% + var(--gap))
      );
      mask-image: linear-gradient(
        to right,
        #000 calc(50% - var(--gap)),
        transparent calc(50% - var(--gap)),
        transparent calc(50% + var(--gap)),
        #000 calc(50% + var(--gap))
      );
    }

    /* The scene tracks the cursor from the whole window, so neither the canvas nor
       its wrapper needs pointer events; Spline's own wheel handlers there made
       Lenis log preventDefault warnings on every scroll over the robot. */
    .robot-spline canvas {
      display: block;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .robot-spline.is-ready {
      opacity: 1;
    }

    @media (min-width: 1024px) {
      .robot-spline {
        display: block;
        grid-column: 2;
        grid-row: 1;
        justify-self: center;
        align-self: end;
        position: relative;
        z-index: 1;
        /* The scene crops the robot's legs at its own bottom edge, so that edge must be
           the bottom of the screen: the robot stands on it and takes the whole height.
           The box is the hero's content height plus its bottom padding (5rem), and no
           taller, or the hero would outgrow the screen and push the scroll cue out. */
        margin-bottom: -5rem;
        width: min(calc((100svh - 7.1rem) * 0.97), 56vw);
        aspect-ratio: 0.97;
        transform-origin: 50% 100%;
      }

      /* On desktop the Spline robot is on its way: keep the CSS one out of sight so
         it never flashes up first. It only appears if Spline fails or is too slow.
         Scoped to the widths where the Spline canvas is shown: below this the CSS
         robot must always show, even if the window was resized after load. */
      .robot-stage.awaiting-spline .robot-half,
      .robot-stage.is-spline .robot-half {
        opacity: 0;
        visibility: hidden;
        transition:
          opacity 0.6s ease,
          visibility 0s 0.6s;
      }

      .robot-stage.is-spline + .robot-hint {
        visibility: hidden;
      }
    }

    .robot-hint {
      margin-top: 0.5rem;
      text-align: center;
      font-size: 0.8125rem;
      color: var(--text-muted);
      letter-spacing: 0.02em;
    }

    @media (hover: none) {
      .robot-hint {
        display: none;
      }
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

    /* Touch screens have no cursor to follow: the robot looks around on its own. */
    .hero.gaze-idle {
      animation: gaze-idle 9s ease-in-out infinite;
    }

    @keyframes gaze-idle {
      0%,
      100% {
        --gx: 0;
        --gy: 0;
      }
      25% {
        --gx: 0.7;
        --gy: -0.2;
      }
      50% {
        --gx: -0.6;
        --gy: 0.2;
      }
      75% {
        --gx: 0.15;
        --gy: 0.45;
      }
    }

    /* Copy left, robot right: desktops, and landscape tablets or short windows too,
       where a stacked layout would push the robot below the fold. */
    @media (min-width: 1024px), (min-width: 700px) and (orientation: landscape) {
      .hero-grid {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: clamp(2rem, 4vw, 4rem);
      }

      /* The CSS robot and the Spline canvas share the right-hand cell. */
      .hero-visual {
        grid-column: 2;
        grid-row: 1;
      }

      .robot-stage {
        width: min(100%, 32rem, calc(100svh - 15rem));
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

      .robot-stage {
        width: min(100%, 26rem);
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
  private rig = viewChild.required<ElementRef<HTMLElement>>('rig');
  private halfLeft = viewChild.required<ElementRef<HTMLElement>>('halfLeft');
  private halfRight = viewChild.required<ElementRef<HTMLElement>>('halfRight');
  private hint = viewChild.required<ElementRef<HTMLElement>>('hint');
  private reveal = viewChild.required<ElementRef<HTMLElement>>('reveal');
  private cue = viewChild.required<ElementRef<HTMLElement>>('cue');
  private splineWrap = viewChild.required<ElementRef<HTMLElement>>('splineWrap');
  private splineCanvas = viewChild.required<ElementRef<HTMLCanvasElement>>('splineCanvas');
  private spline?: SplineApp;
  private stopSplineWatch?: () => void;

  /** Whether this visit will try the Spline robot; decided before the first render. */
  readonly splinePlanned = typeof window !== 'undefined' && canUseSpline();
  /** True once the Spline robot has loaded and replaced the CSS one. */
  readonly splineReady = signal(false);
  /** True when Spline failed or took too long; the CSS robot shows instead. */
  readonly splineFailed = signal(false);
  private revertScene?: () => void;
  private stopGaze?: () => void;
  private destroyed = false;

  ngAfterViewInit() {
    if (typeof window === 'undefined') return;
    this.startGaze();
    this.motion.whenReady().then((kit) => {
      if (!kit || this.destroyed || !this.motion.isDesktop) return;
      this.buildScene(kit.gsap);
      if (this.splinePlanned) this.ngZone.runOutsideAngular(() => this.loadSpline());
    });
  }

  ngOnDestroy() {
    this.destroyed = true;
    this.stopGaze?.();
    this.revertScene?.();
    this.stopSplineWatch?.();
    this.spline?.dispose();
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
   * Points the robot at the cursor by easing --gx / --gy (-1..1) on the hero; the
   * robot reads them in CSS. Runs outside Angular and only animates while the
   * eyes are still catching up, so a still mouse costs nothing.
   */
  private startGaze() {
    const host = this.hero().nativeElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      host.classList.add('gaze-idle');
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      const clamp = (value: number) => Math.max(-1, Math.min(1, value));
      let targetX = 0;
      let targetY = 0;
      let x = 0;
      let y = 0;
      let frame = 0;

      const tick = () => {
        x += (targetX - x) * 0.1;
        y += (targetY - y) * 0.1;
        host.style.setProperty('--gx', x.toFixed(3));
        host.style.setProperty('--gy', y.toFixed(3));
        frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002 ? requestAnimationFrame(tick) : 0;
      };
      const onMove = (event: PointerEvent) => {
        // Measured from the robot's head, scaled to half the window either way.
        const box = this.rig().nativeElement.getBoundingClientRect();
        if (box.bottom < 0) return;
        targetX = clamp((event.clientX - (box.left + box.width / 2)) / (window.innerWidth / 2));
        targetY = clamp((event.clientY - (box.top + box.height * 0.4)) / (window.innerHeight / 2));
        frame ||= requestAnimationFrame(tick);
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      this.stopGaze = () => {
        window.removeEventListener('pointermove', onMove);
        cancelAnimationFrame(frame);
      };
    });
  }

  /**
   * Swaps in the Spline robot (about 2 MB with its engine) where canUseSpline()
   * allows it, only after the intro has finished and the page is idle. It renders
   * only while on screen.
   */
  private async loadSpline() {
    // Never leave the stage empty: if the scene is not up in time, show the CSS robot.
    const fallback = setTimeout(() => this.ngZone.run(() => this.splineFailed.set(true)), 9000);

    await this.introFinished();
    await new Promise<void>((resolve) =>
      'requestIdleCallback' in window ? requestIdleCallback(() => resolve(), { timeout: 2500 }) : setTimeout(resolve, 1200),
    );
    if (this.destroyed) return;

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
      clearTimeout(fallback);
      this.ngZone.run(() => this.splineFailed.set(true));
      return;
    }

    clearTimeout(fallback);
    this.ngZone.run(() => this.splineReady.set(true));
    // The CSS robot is hidden now; stop steering it.
    this.stopGaze?.();

    // The scene follows pointer moves made on its canvas, but the canvas ignores the
    // pointer (so the page scrolls over it). Hand it every real move on the page, so
    // the robot watches the cursor wherever it is. Not bubbling, so it cannot loop.
    const canvas = this.splineCanvas().nativeElement;
    const forward = (event: PointerEvent) => {
      if (!event.isTrusted) return;
      canvas.dispatchEvent(
        new PointerEvent('pointermove', {
          clientX: event.clientX,
          clientY: event.clientY,
          screenX: event.screenX,
          screenY: event.screenY,
          pointerId: event.pointerId,
          pointerType: event.pointerType,
          isPrimary: event.isPrimary,
        }),
      );
    };
    window.addEventListener('pointermove', forward, { passive: true });

    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? this.spline?.play() : this.spline?.stop()));
    observer.observe(this.rig().nativeElement);

    // Spline freezes the whole tab if its canvas is hidden (display: none, which is what
    // narrow widths do to it) while it is still rendering. The observer above reacts a
    // frame too late, so stop the scene the moment the width drops below the desktop
    // layout, and start it again when the width comes back (the observer watches the
    // CSS stage, which stays on screen throughout, so it would not fire).
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onWidth = () => (desktop.matches ? this.spline?.play() : this.spline?.stop());
    desktop.addEventListener('change', onWidth);

    this.stopSplineWatch = () => {
      observer.disconnect();
      window.removeEventListener('pointermove', forward);
      desktop.removeEventListener('change', onWidth);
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
   * Desktop scroll scene, pinned for 110% of a screen: the copy slides off, the
   * robot moves to the centre and grows a little, then splits down the middle and
   * the halves swing apart to reveal the line behind them, which stays until About
   * scrolls in.
   */
  private buildScene(gsap: typeof import('gsap').gsap) {
    const ctx = gsap.context(() => {
      const rig = this.rig().nativeElement;
      // How far the robot must travel to sit in the middle of the stage.
      const toCentre = () => {
        const box = rig.getBoundingClientRect();
        return window.innerWidth / 2 - (box.left + box.width / 2);
      };

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: this.hero().nativeElement,
          start: 'top top',
          end: '+=110%',
          scrub: 0.6,
          pin: true,
          invalidateOnRefresh: true,
        },
      });

      // Explicit starts on every axis: GSAP must not fold any live CSS value into its own.
      timeline
        .fromTo(this.copy().nativeElement, { x: 0, y: 0, opacity: 1 }, { x: -90, opacity: 0, duration: 0.3 }, 0)
        .fromTo([this.cue().nativeElement, this.hint().nativeElement], { opacity: 1 }, { opacity: 0, duration: 0.15 }, 0)
        .fromTo([rig, this.splineWrap().nativeElement], { x: 0, y: 0, scale: 1 }, { x: toCentre, scale: 1.1, duration: 0.4, ease: 'power2.inOut' }, 0)
        .fromTo(
          this.halfLeft().nativeElement,
          { x: 0, rotate: 0 },
          { x: () => -window.innerWidth * 0.6, rotate: -14, duration: 0.5, ease: 'power2.in' },
          0.45,
        )
        .fromTo(
          this.halfRight().nativeElement,
          { x: 0, rotate: 0 },
          { x: () => window.innerWidth * 0.6, rotate: 14, duration: 0.5, ease: 'power2.in' },
          0.45,
        )
        // The Spline canvas cannot be drawn twice, so it opens a gap down the middle instead.
        .fromTo(this.splineWrap().nativeElement, { '--gap': '0%' }, { '--gap': '55%', duration: 0.5, ease: 'power2.in' }, 0.45)
        .fromTo(this.reveal().nativeElement, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3 }, 0.6);
    }, this.hero().nativeElement);

    this.revertScene = () => ctx.revert();
  }
}
