import { AfterViewInit, Component, ElementRef, OnDestroy, inject, viewChild } from '@angular/core';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { MotionService } from '../../core/services/motion.service';

/** One screenshot floating in the hero's 3D space. Positions are % of the stage. */
interface FloatingShot {
  src: string;
  width: number;
  height: number;
  /** Desktop placement and depth. */
  x: string;
  y: string;
  w: string;
  z: number;
  r: number;
  /** Phone placement, or null to leave the shot out on small screens. */
  mobile: { x: string; y: string; w: string } | null;
  phone?: boolean;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [ButtonComponent],
  template: `
    <section id="home" #hero class="hero relative">
      <div class="hero-stage relative min-h-[100svh] overflow-hidden">
        <!-- Project shots floating in depth; on scroll they burst outward past the edges -->
        <div class="hero-space" aria-hidden="true">
          <div #layer class="hero-layer">
            @for (shot of shots; track shot.src; let i = $index) {
              <figure
                class="hero-shot"
                [class.hero-shot--phone]="shot.phone"
                [class.hero-shot--desktop-only]="!shot.mobile"
                [style.--x]="shot.x"
                [style.--y]="shot.y"
                [style.--w]="shot.w"
                [style.--z.px]="shot.z"
                [style.--r.deg]="shot.r"
                [style.--mx]="shot.mobile?.x"
                [style.--my]="shot.mobile?.y"
                [style.--mw]="shot.mobile?.w"
                [style.--i]="i"
              >
                <div class="hero-shot__card">
                  <img
                    [src]="shot.src"
                    [width]="shot.width"
                    [height]="shot.height"
                    alt=""
                    decoding="async"
                    fetchpriority="low"
                  />
                </div>
              </figure>
            }
          </div>
        </div>

        <div class="hero-content container mx-auto px-6 relative z-10">
          <h1 class="hero-name font-display font-bold text-text-main">
            <!-- &ngsp; keeps a real space between the words for screen readers and copy-paste -->
            <span #wordLeft class="hero-word hero-word--left">Youssef</span>&ngsp;<span #wordRight class="hero-word hero-word--right">Ezzat</span>
            <span class="sr-only">, Frontend Developer</span>
          </h1>

          <div #meta class="hero-meta">
            <div class="max-w-md">
              <p class="font-display text-xl md:text-2xl font-semibold text-text-main mb-3">
                Frontend Developer <span class="text-primary-600 dark:text-primary-400">· Angular</span>
              </p>
              <p class="text-base md:text-lg text-text-muted leading-relaxed mb-7">
                Building fast, scalable, and pixel-perfect user interfaces. Focused on performance,
                clean code, and seamless user experience.
              </p>
              <div class="flex flex-col sm:flex-row gap-3">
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
            </div>

            <p class="hero-status text-sm text-text-muted">
              <span class="hero-status__dot" aria-hidden="true"></span>
              Available for freelance &amp; full-time
            </p>
          </div>
        </div>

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

    /* ── 3D space ──
       Entrance keyframes use fill-mode backwards: once they finish they let go of
       opacity, so the scroll scene's inline styles can take over. */
    .hero-space {
      position: absolute;
      inset: 0;
      perspective: 1100px;
      perspective-origin: 50% 45%;
      pointer-events: none;
    }

    .hero-layer {
      position: absolute;
      inset: 0;
      transform-style: preserve-3d;
    }

    /* The figure places the shot in depth; its card is what the scroll scene moves. */
    .hero-shot {
      position: absolute;
      left: var(--x);
      top: var(--y);
      width: var(--w);
      margin: 0;
      transform: translate3d(0, 0, var(--z)) rotate(var(--r));
      transform-style: preserve-3d;
      animation: hero-shot-in 1.1s cubic-bezier(0.16, 1, 0.3, 1) backwards;
      animation-delay: calc(0.15s + var(--i) * 0.06s);
    }

    .hero-shot__card {
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid var(--border-main);
      background: var(--bg-card);
      box-shadow: 0 24px 48px -20px rgb(2 6 23 / 0.55);
    }

    .hero-shot--phone .hero-shot__card {
      border-radius: 22px;
      border-width: 3px;
    }

    .hero-shot img {
      display: block;
      width: 100%;
      height: auto;
    }

    @keyframes hero-shot-in {
      from {
        opacity: 0;
        translate: 0 0 -700px;
      }
      to {
        opacity: 1;
        translate: 0 0 0;
      }
    }

    /* ── Name ── */
    .hero-content {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding-top: 7rem;
      padding-bottom: 6rem;
      min-height: 100svh;
    }

    .hero-name {
      display: flex;
      flex-direction: column;
      font-size: clamp(4rem, 15vw, 11.5rem);
      line-height: 0.88;
      letter-spacing: -0.04em;
      margin-bottom: clamp(2rem, 5vh, 3.5rem);
    }

    .hero-word {
      display: block;
      width: fit-content;
      animation: hero-word-in 1s cubic-bezier(0.16, 1, 0.3, 1) backwards;
    }

    .hero-word--left {
      --from: -6vw;
    }

    .hero-word--right {
      --from: 6vw;
      align-self: flex-end;
      animation-delay: 0.08s;
    }

    @keyframes hero-word-in {
      from {
        opacity: 0;
        translate: var(--from) 0;
      }
      to {
        opacity: 1;
        translate: 0 0;
      }
    }

    .hero-meta {
      display: flex;
      flex-direction: column;
      gap: 2rem;
      animation: hero-meta-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.25s backwards;
    }

    @keyframes hero-meta-in {
      from {
        opacity: 0;
        translate: 0 24px;
      }
      to {
        opacity: 1;
        translate: 0 0;
      }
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

    /* Hold the entrance until the logo intro hands over (see IntroComponent). */
    :host-context(html.intro-running) .hero-shot,
    :host-context(html.intro-running) .hero-word,
    :host-context(html.intro-running) .hero-meta {
      animation-play-state: paused;
    }

    @media (min-width: 768px) {
      .hero-meta {
        flex-direction: row;
        align-items: flex-end;
        justify-content: space-between;
      }
    }

    /* ── Phones: fewer, smaller shots above the name ── */
    @media (max-width: 767px) {
      .hero-shot {
        left: var(--mx);
        top: var(--my);
        width: var(--mw);
      }

      .hero-shot--desktop-only {
        display: none;
      }

      .hero-content {
        justify-content: flex-end;
        padding-top: 16rem;
        padding-bottom: 7rem;
      }

      .hero-cue {
        display: none;
      }
    }
  `,
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  private motion = inject(MotionService);
  private hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private layer = viewChild.required<ElementRef<HTMLElement>>('layer');
  private wordLeft = viewChild.required<ElementRef<HTMLElement>>('wordLeft');
  private wordRight = viewChild.required<ElementRef<HTMLElement>>('wordRight');
  private meta = viewChild.required<ElementRef<HTMLElement>>('meta');
  private cue = viewChild.required<ElementRef<HTMLElement>>('cue');
  private revertScene?: () => void;
  private destroyed = false;

  readonly shots: FloatingShot[] = [
    { src: 'img/yummy-640.webp', width: 640, height: 324, x: '45%', y: '5%', w: '14rem', z: -200, r: -4, mobile: { x: '-6%', y: '12%', w: '11rem' } },
    { src: 'img/angular-lab/phone-dashboard-390.webp', width: 390, height: 844, x: '62%', y: '14%', w: '7.5rem', z: -420, r: 4, phone: true, mobile: { x: '40%', y: '8%', w: '5.2rem' } },
    { src: 'img/movie-app-640.webp', width: 640, height: 327, x: '73%', y: '8%', w: '17rem', z: -120, r: 6, mobile: { x: '66%', y: '13%', w: '10rem' } },
    { src: 'img/angular-lab/desktop-learn-signals-640.webp', width: 640, height: 400, x: '16%', y: '45%', w: '13rem', z: -700, r: -3, mobile: null },
    { src: 'img/vuestock-640.webp', width: 640, height: 328, x: '46%', y: '65%', w: '16rem', z: -260, r: 4, mobile: null },
    { src: 'img/angular-lab/phone-journey-390.webp', width: 390, height: 844, x: '87%', y: '60%', w: '6.5rem', z: -380, r: -6, phone: true, mobile: null },
    { src: 'img/hospital-redesign-640.webp', width: 640, height: 363, x: '63%', y: '80%', w: '14rem', z: -620, r: -4, mobile: null },
    { src: 'img/angular-lab-640.webp', width: 640, height: 400, x: '49%', y: '38%', w: '12rem', z: -950, r: 3, mobile: null },
  ];

  ngAfterViewInit() {
    this.motion.whenReady().then((kit) => {
      if (!kit || this.destroyed || !this.motion.isDesktop) return;
      const { gsap } = kit;

      const ctx = gsap.context(() => {
        // The stage stays pinned while the name splits apart and every shot bursts
        // outward from the centre, past the edges. No single shot ever fills the screen.
        const layer = this.layer().nativeElement;
        const cards = gsap.utils.toArray<HTMLElement>('.hero-shot__card');
        // Measured from the shot's slot in the stage, so the scene is right whatever
        // the scroll position when it is built; recomputed on resize.
        const outward = (card: HTMLElement, axis: 'x' | 'y') => {
          const slot = card.parentElement as HTMLElement;
          const centre = axis === 'x' ? slot.offsetLeft + slot.offsetWidth / 2 : slot.offsetTop + slot.offsetHeight / 2;
          const size = axis === 'x' ? layer.clientWidth : layer.clientHeight;
          return (centre - size * (axis === 'x' ? 0.5 : 0.45)) * 1.1;
        };

        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: this.hero().nativeElement,
            start: 'top top',
            end: '+=100%',
            scrub: 0.6,
            pin: true,
            // No spacer: About slides up over the pinned stage while the name splits
            // and the shots burst, so there is never an empty screen in between.
            pinSpacing: false,
            invalidateOnRefresh: true,
          },
        });

        // fromTo with explicit starts: the entrance keyframes may still be running
        // when this is built, and GSAP must not record their in-between values.
        timeline
          .fromTo(
            cards,
            { x: 0, y: 0, z: 0 },
            { x: (_: number, card: HTMLElement) => outward(card, 'x'), y: (_: number, card: HTMLElement) => outward(card, 'y'), z: 220, ease: 'power1.in' },
            0,
          )
          .fromTo(cards, { opacity: 1 }, { opacity: 0, duration: 0.4 }, 0.6)
          .fromTo(this.wordLeft().nativeElement, { xPercent: 0, opacity: 1 }, { xPercent: -55, opacity: 0 }, 0)
          .fromTo(this.wordRight().nativeElement, { xPercent: 0, opacity: 1 }, { xPercent: 55, opacity: 0 }, 0)
          .fromTo(this.meta().nativeElement, { y: 0, opacity: 1 }, { y: -48, opacity: 0, duration: 0.45 }, 0)
          .fromTo(this.cue().nativeElement, { opacity: 1 }, { opacity: 0, duration: 0.2 }, 0);
      }, this.hero().nativeElement);

      this.revertScene = () => ctx.revert();
    });
  }

  ngOnDestroy() {
    this.destroyed = true;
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
}
