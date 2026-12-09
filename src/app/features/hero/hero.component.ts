import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { MotionService } from '../../core/services/motion.service';

interface Screen {
  /** Base path without the `-640.webp` / `-1280.webp` suffix. */
  base: string;
  name: string;
}

/** How long each project stays on the laptop screen. */
const SCREEN_INTERVAL = 3200;

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [ButtonComponent, NgTemplateOutlet],
  template: `
    <section id="home" #hero class="hero relative">
      <div class="hero-stage relative min-h-[100svh] overflow-hidden">
        <div class="hero-grid container mx-auto px-6 relative z-10">
          <!-- Left: who and what -->
          <div #copy>
            <div class="hero-copy">
              <h1 class="hero-name font-display font-bold text-text-main">
                Youssef<br />
                Ezzat
              </h1>
              <p class="font-display text-xl md:text-2xl font-semibold text-text-main mb-3">
                Frontend Developer <span class="text-primary-600 dark:text-primary-400">· Angular</span>
              </p>
              <p class="text-base md:text-lg text-text-muted leading-relaxed mb-8 max-w-md">
                Building fast, scalable, and pixel-perfect user interfaces. Focused on performance,
                clean code, and seamless user experience.
              </p>
              <div class="flex flex-col sm:flex-row gap-3 mb-6">
                <app-button variant="primary" size="md" (click)="scrollTo('#projects')">
                  View Projects
                  <svg class="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                  </svg>
                </app-button>
                <app-button variant="outline" size="md" (click)="downloadCV()">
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
              <p class="hero-status text-sm text-text-muted">
                <span class="hero-status__dot" aria-hidden="true"></span>
                Available for freelance &amp; full-time
              </p>
            </div>
          </div>

          <!-- Right: a laptop cycling through the projects; on scroll its screen splits open -->
          <div class="hero-laptop" aria-hidden="true">
            <div #rig class="laptop">
              <div class="laptop__lid">
                <div #halfLeft class="laptop__half laptop__half--left">
                  <ng-container *ngTemplateOutlet="screenTpl" />
                </div>
                <div #halfRight class="laptop__half laptop__half--right">
                  <ng-container *ngTemplateOutlet="screenTpl" />
                </div>
              </div>
              <div #base class="laptop__base"></div>
            </div>
            <p #caption class="laptop__caption">{{ screens[current()].name }}</p>
          </div>
        </div>

        <!-- Revealed in the gap when the screen splits open -->
        <p #reveal class="hero-reveal font-display" aria-hidden="true">Clean, fast, pixel-perfect.</p>

        <button #cue type="button" class="hero-cue" (click)="scrollTo('#about')" aria-label="Scroll to About">
          <span class="hero-cue__label">Scroll</span>
          <span class="hero-cue__line" aria-hidden="true"></span>
        </button>
      </div>
    </section>

    <!-- The screen content, drawn twice (one copy per half) so the two halves can part. -->
    <ng-template #screenTpl>
      <div class="laptop__screen">
        @for (screen of screens; track screen.base; let i = $index) {
          @if (i === 0 || restLoaded()) {
            <img
              class="laptop__shot"
              [class.is-on]="i === current()"
              [src]="screen.base + '-640.webp'"
              [srcset]="screen.base + '-640.webp 640w, ' + screen.base + '-1280.webp 1280w'"
              sizes="(min-width: 1024px) 36rem, 92vw"
              width="1280"
              height="800"
              alt=""
              decoding="async"
              [attr.fetchpriority]="i === 0 ? 'high' : 'low'"
            />
          }
        }
      </div>
    </ng-template>
  `,
  styles: `
    .hero-stage {
      display: flex;
      align-items: stretch;
    }

    .hero-grid {
      display: grid;
      align-items: center;
      gap: 3.5rem;
      padding-top: 7rem;
      padding-bottom: 5rem;
      min-height: 100svh;
    }

    .hero-name {
      font-size: clamp(3rem, 5.6vw, 5.5rem);
      line-height: 0.95;
      letter-spacing: -0.035em;
      margin-bottom: 1.5rem;
    }

    /* Entrances use fill-mode backwards and sit on wrappers the scroll scene never
       touches, so GSAP always measures clean values. */
    .hero-copy {
      animation: hero-rise-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) backwards;
    }

    .hero-laptop {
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
    :host-context(html.intro-running) .hero-laptop {
      animation-play-state: paused;
    }

    .hero-status {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
    }

    .hero-status__dot {
      width: 8px;
      height: 8px;
      border-radius: 9999px;
      background: #22c55e;
      box-shadow: 0 0 0 4px rgb(34 197 94 / 0.18);
    }

    /* ── Laptop, built in CSS 3D ── */
    .hero-laptop {
      perspective: 1600px;
    }

    .laptop {
      width: 100%;
      max-width: 36rem;
      margin-inline: auto;
      transform: rotateX(6deg) rotateY(-16deg);
      transform-style: preserve-3d;
    }

    .laptop__lid {
      position: relative;
      aspect-ratio: 16 / 10;
      transform-style: preserve-3d;
    }

    /* Each half shows the full screen clipped to its side; together they read as one. */
    .laptop__half {
      position: absolute;
      inset: 0;
      padding: 2.4%;
      background: #0b0d12;
      border: 1px solid rgb(255 255 255 / 0.08);
      border-radius: 18px;
      box-shadow: 0 40px 80px -30px rgb(2 6 23 / 0.7);
    }

    .laptop__half--left {
      clip-path: inset(0 50% 0 0);
    }

    .laptop__half--right {
      clip-path: inset(0 0 0 50%);
    }

    .laptop__screen {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 8px;
      overflow: hidden;
      background: #000;
    }

    .laptop__shot {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top;
      opacity: 0;
      transition: opacity 0.9s ease;
    }

    .laptop__shot.is-on {
      opacity: 1;
    }

    .laptop__base {
      position: relative;
      width: 114%;
      margin-left: -7%;
      height: 14px;
      border-radius: 2px 2px 14px 14px;
      background: linear-gradient(to bottom, #3a3f4b, #161920 70%);
      box-shadow: 0 24px 40px -18px rgb(2 6 23 / 0.8);
    }

    /* The thumb notch in the front edge */
    .laptop__base::before {
      content: '';
      position: absolute;
      top: 0;
      left: 50%;
      width: 16%;
      height: 5px;
      translate: -50% 0;
      border-radius: 0 0 6px 6px;
      background: #0b0d12;
    }

    .laptop__caption {
      margin-top: 1.75rem;
      text-align: center;
      font-size: 0.8125rem;
      color: var(--text-muted);
      letter-spacing: 0.04em;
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
      font-size: 11px;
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

    @media (min-width: 1024px) {
      .hero-grid {
        grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
        gap: 4rem;
      }
    }

    @media (max-width: 1023px) {
      .hero-cue {
        display: none;
      }

      .laptop {
        transform: rotateX(4deg) rotateY(-8deg);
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
  private base = viewChild.required<ElementRef<HTMLElement>>('base');
  private reveal = viewChild.required<ElementRef<HTMLElement>>('reveal');
  private cue = viewChild.required<ElementRef<HTMLElement>>('cue');
  private caption = viewChild.required<ElementRef<HTMLElement>>('caption');
  private revertScene?: () => void;
  private stopSlideshow?: () => void;
  private destroyed = false;

  readonly screens: Screen[] = [
    { base: 'img/angular-lab/desktop-home', name: 'Angular Lab' },
    { base: 'img/angular-lab/desktop-dashboard', name: 'Angular Lab · Dashboard' },
    { base: 'img/yummy', name: 'Yummy Food App' },
    { base: 'img/angular-lab/desktop-learn-signals', name: 'Angular Lab · Signals lesson' },
    { base: 'img/movie-app', name: 'Movie App' },
    { base: 'img/vuestock', name: 'VueStock Dashboard' },
    { base: 'img/hospital-redesign', name: 'Hospital UI/UX Redesign' },
  ];

  /** Index of the project on screen. */
  readonly current = signal(0);
  /** The first shot loads with the page; the rest only once the page has settled. */
  readonly restLoaded = signal(false);

  ngAfterViewInit() {
    if (typeof window === 'undefined') return;
    this.startSlideshow();
    this.motion.whenReady().then((kit) => {
      if (!kit || this.destroyed || !this.motion.isDesktop) return;
      this.buildScene(kit.gsap);
    });
  }

  ngOnDestroy() {
    this.destroyed = true;
    this.stopSlideshow?.();
    this.revertScene?.();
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

  /** Cycles the projects on the screen while the hero is visible; holds still for reduced motion. */
  private startSlideshow() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof IntersectionObserver === 'undefined') return;

    this.ngZone.runOutsideAngular(() => {
      let timer: ReturnType<typeof setInterval> | undefined;
      const loadRest = setTimeout(() => this.ngZone.run(() => this.restLoaded.set(true)), 1800);
      const start = () => {
        timer ??= setInterval(() => {
          this.ngZone.run(() => this.current.update((i) => (i + 1) % this.screens.length));
        }, SCREEN_INTERVAL);
      };
      const stop = () => {
        clearInterval(timer);
        timer = undefined;
      };
      const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
      observer.observe(this.rig().nativeElement);

      this.stopSlideshow = () => {
        stop();
        clearTimeout(loadRest);
        observer.disconnect();
      };
    });
  }

  /**
   * Desktop scroll scene, pinned for 110% of a screen:
   * the copy slides off, the laptop turns to face you and moves to the centre,
   * its base drops away, then the screen splits down the middle and the halves
   * swing apart to reveal the line behind them, which stays until About arrives.
   */
  private buildScene(gsap: typeof import('gsap').gsap) {
    const ctx = gsap.context(() => {
      const rig = this.rig().nativeElement;
      // How far the laptop must travel to sit in the middle of the stage.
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
        .fromTo([this.cue().nativeElement, this.caption().nativeElement], { opacity: 1 }, { opacity: 0, duration: 0.15 }, 0)
        .fromTo(
          rig,
          { x: 0, y: 0, scale: 1, rotateX: 6, rotateY: -16 },
          { x: toCentre, scale: 1.12, rotateX: 0, rotateY: 0, duration: 0.38, ease: 'power2.inOut' },
          0,
        )
        .fromTo(this.base().nativeElement, { y: 0, opacity: 1 }, { y: 70, opacity: 0, duration: 0.22 }, 0.36)
        .fromTo(
          this.halfLeft().nativeElement,
          { x: 0, rotateY: 0, opacity: 1 },
          { x: () => -window.innerWidth * 0.62, rotateY: 28, duration: 0.5, ease: 'power2.in' },
          0.45,
        )
        .fromTo(
          this.halfRight().nativeElement,
          { x: 0, rotateY: 0, opacity: 1 },
          { x: () => window.innerWidth * 0.62, rotateY: -28, duration: 0.5, ease: 'power2.in' },
          0.45,
        )
        // The line stays up after the halves are gone; About then scrolls in over it,
        // so the stage is never empty.
        .fromTo(this.reveal().nativeElement, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3 }, 0.6);
    }, this.hero().nativeElement);

    this.revertScene = () => ctx.revert();
  }
}
