import { AfterViewInit, Component, ElementRef, OnDestroy, inject, viewChild } from '@angular/core';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { MotionService } from '../../core/services/motion.service';
import { HeroVisualComponent } from './hero-visual.component';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [ButtonComponent, HeroVisualComponent],
  template: `
    <section id="home" #hero class="hero relative">
      <div class="hero-stage relative min-h-[100svh] overflow-hidden">
        <div class="hero-content container mx-auto px-6 relative z-10">
          <h1 class="hero-name font-display font-bold text-text-main">
            <!-- &ngsp; keeps a real space between the words for screen readers and copy-paste -->
            <span #wordLeft class="hero-word hero-word--left">Youssef</span>&ngsp;<span #wordRight class="hero-word hero-word--right">Ezzat</span>
            <span class="sr-only">, Frontend Developer</span>
          </h1>

          <div class="hero-row">
            <div #meta class="hero-meta">
              <p class="font-display text-xl md:text-2xl font-semibold text-text-main mb-3">
                Frontend Developer <span class="text-primary-600 dark:text-primary-400">· Angular</span>
              </p>
              <p class="text-base md:text-lg text-text-muted leading-relaxed mb-7 max-w-md">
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

            <div #visual class="hero-visual">
              <app-hero-visual />
            </div>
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

    .hero-content {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding-top: 6rem;
      padding-bottom: 5.5rem;
      min-height: 100svh;
    }

    /* ── Name: one word each side; on scroll they slide apart ──
       Entrance keyframes use fill-mode backwards: once they finish they let go of
       opacity and translate, so the scroll scene's inline styles can take over. */
    .hero-name {
      display: flex;
      flex-direction: column;
      /* Bound by height too, so the whole stage fits on short laptop screens. */
      font-size: clamp(3.75rem, min(11vw, 16vh), 9.25rem);
      line-height: 0.88;
      letter-spacing: -0.04em;
      margin-bottom: clamp(1.75rem, 4vh, 3rem);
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

    /* ── Copy on the left, the code editor on the right ── */
    .hero-row {
      display: grid;
      gap: 2.5rem;
      align-items: end;
    }

    .hero-meta {
      animation: hero-rise-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.25s backwards;
    }

    .hero-visual {
      animation: hero-rise-in 1s cubic-bezier(0.16, 1, 0.3, 1) 0.35s backwards;
    }

    @keyframes hero-rise-in {
      from {
        opacity: 0;
        translate: 0 32px;
      }
      to {
        opacity: 1;
        translate: 0 0;
      }
    }

    /* Hold the entrance until the logo intro hands over (see IntroComponent). */
    :host-context(html.intro-running) .hero-word,
    :host-context(html.intro-running) .hero-meta,
    :host-context(html.intro-running) .hero-visual {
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
      .hero-row {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 4rem;
      }
    }

    @media (min-width: 1024px) and (max-height: 820px) {
      .hero-content {
        padding-top: 5.5rem;
        padding-bottom: 3rem;
      }
    }

    @media (max-width: 1023px) {
      .hero-cue {
        display: none;
      }
    }
  `,
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  private motion = inject(MotionService);
  private hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private wordLeft = viewChild.required<ElementRef<HTMLElement>>('wordLeft');
  private wordRight = viewChild.required<ElementRef<HTMLElement>>('wordRight');
  private meta = viewChild.required<ElementRef<HTMLElement>>('meta');
  private visual = viewChild.required<ElementRef<HTMLElement>>('visual');
  private cue = viewChild.required<ElementRef<HTMLElement>>('cue');
  private revertScene?: () => void;
  private destroyed = false;

  ngAfterViewInit() {
    this.motion.whenReady().then((kit) => {
      if (!kit || this.destroyed || !this.motion.isDesktop) return;
      const { gsap } = kit;

      const ctx = gsap.context(() => {
        // The stage stays pinned while the name splits apart and the editor swings
        // away to the right. About rises over it as a sheet (no pin spacing), so
        // there is never an empty screen in between.
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: this.hero().nativeElement,
            start: 'top top',
            end: '+=100%',
            scrub: 0.6,
            pin: true,
            pinSpacing: false,
          },
        });

        // fromTo with explicit starts on every axis: the entrance keyframes may still
        // be running (or paused behind the intro) when this is built, and GSAP folds a
        // live CSS translate into its own transform unless told where to start.
        timeline
          .fromTo(this.wordLeft().nativeElement, { x: 0, y: 0, xPercent: 0, opacity: 1 }, { xPercent: -55, opacity: 0 }, 0)
          .fromTo(this.wordRight().nativeElement, { x: 0, y: 0, xPercent: 0, opacity: 1 }, { xPercent: 55, opacity: 0 }, 0)
          .fromTo(this.meta().nativeElement, { x: 0, y: 0, opacity: 1 }, { y: -48, opacity: 0, duration: 0.45 }, 0)
          .fromTo(
            this.visual().nativeElement,
            { x: 0, y: 0, rotateY: 0, opacity: 1, transformPerspective: 1200 },
            { x: 180, rotateY: -22, opacity: 0, duration: 0.7, ease: 'power1.in' },
            0,
          )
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
