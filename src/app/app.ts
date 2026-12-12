import { Component, signal, OnInit, AfterViewInit, OnDestroy, NgZone, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Meta } from '@angular/platform-browser';
import type { Engine } from 'tsparticles-engine';
import { NavbarComponent } from './features/navbar/navbar.component';
import { HeroComponent } from './features/hero/hero.component';
import { AboutComponent } from './features/about/about.component';
import { SkillsComponent } from './features/skills/skills.component';
import { ProjectsComponent } from './features/projects/projects.component';
import { ExperienceComponent } from './features/experience/experience.component';
import { ContactComponent } from './features/contact/contact.component';
import { FooterComponent } from './features/footer/footer.component';
import { ThemeService } from './core/services/theme.service';
import { SeoService } from './core/services/seo.service';
import { MotionService } from './core/services/motion.service';
import { SectionDividerComponent } from './shared/components/section-divider/section-divider.component';
import { ScrollRulerComponent } from './shared/components/scroll-ruler/scroll-ruler.component';
import { IntroComponent } from './shared/components/intro/intro.component';
import { CaseStudyComponent } from './features/case-study/case-study.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    HeroComponent,
    AboutComponent,
    SkillsComponent,
    ProjectsComponent,
    ExperienceComponent,
    ContactComponent,
    FooterComponent,
    SectionDividerComponent,
    ScrollRulerComponent,
    IntroComponent,
    CaseStudyComponent,
  ],
  template: `
    <div class="min-h-screen bg-bg-main selection:bg-primary-600/30 relative">
      <a href="#main" class="skip-link">Skip to content</a>

      <!-- Global tsparticles container -->
      <div id="tsparticles" class="fixed inset-0 z-0 pointer-events-none"></div>

      @if (caseStudy) {
        <app-case-study />
      } @else if (notFound) {
        <!-- Any address other than the home page: the host serves this app for every path. -->
        <app-intro />
        <main id="main" tabindex="-1" class="outline-none relative z-10 min-h-[100svh] flex flex-col items-center justify-center gap-6 px-6 text-center">
          <p class="font-display font-bold text-7xl md:text-8xl text-primary-600 dark:text-primary-400">404</p>
          <h1 class="font-display font-bold text-3xl md:text-4xl text-text-main">This page does not exist.</h1>
          <p class="max-w-md text-text-muted">The link may be old or mistyped. Everything lives on the home page.</p>
          <a href="/" class="rounded-full bg-primary-600 px-6 py-3 font-medium text-white transition-colors hover:bg-primary-700">Back to the portfolio</a>
        </main>
      } @else {
      <app-navbar />
      <app-scroll-ruler />
      <app-intro />

      <main id="main" tabindex="-1" class="outline-none">
        <app-hero />
        <app-about />

        <app-section-divider/>
        <app-skills />

        <app-section-divider/>
        <app-projects />

        <app-section-divider />
        <app-experience />

        <app-section-divider/>
        <app-contact />
      </main>

      <app-footer />
      }

      <!-- Back to Top -->
      @if (showBackToTop()) {
        <button
          type="button"
          (click)="scrollToTop()"
          aria-label="Back to top"
          class="fixed bottom-4 right-4 md:bottom-8 md:right-8 lg:right-16 p-3 md:p-4 bg-primary-600 text-white rounded-full shadow-2xl hover:bg-primary-700 transition-all z-40 animate-in fade-in zoom-in"
        >
          <svg class="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 15l7-7 7 7"></path>
          </svg>
        </button>
      }

    </div>
  `,
  styles: [],
})
export class App implements OnInit, AfterViewInit, OnDestroy {
  showBackToTop = signal(false);
  /** The portfolio is one page; every other path gets the not-found view. */
  private readonly path =
    typeof location !== 'undefined' && location.protocol.startsWith('http') ? location.pathname.replace(/\/+$/, '') || '/' : '/';
  /** Pages: the home page, the Angular Lab case study; every other path is not found. */
  readonly caseStudy = this.path === '/work/angular-lab';
  readonly notFound = !this.caseStudy && !['/', '/index.html'].includes(this.path);
  private meta = inject(Meta);
  private ngZone = inject(NgZone);
  private motion = inject(MotionService);
  private particlesEngine?: Engine;

  constructor(
    private themeService: ThemeService,
    private seoService: SeoService,
  ) {
    if (typeof window !== 'undefined') {
      // Scroll fires constantly; keep it out of change detection and only update on change.
      this.ngZone.runOutsideAngular(() => {
        window.addEventListener(
          'scroll',
          () => {
            const show = window.scrollY > 500;
            if (show !== this.showBackToTop()) this.showBackToTop.set(show);
          },
          { passive: true },
        );
      });
    }
  }

  ngOnInit() {
    if (this.caseStudy) {
      this.seoService.setMetaTags({
        title: 'Angular Lab case study',
        description:
          'How I built Angular Lab: 34 interactive lessons, an in-browser editor and a certified exam, in English and Arabic.',
        keywords: 'Angular, case study, Spring Boot, Arabic, e-learning',
      });
      return;
    }
    if (this.notFound) {
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
      document.title = 'Page not found | Youssef Ezzat';
      return;
    }
    this.seoService.setMetaTags({
      title: 'Frontend Developer',
      description:
        'Graduate of CIS - Ain Shams University. Frontend Developer specializing in Angular and React.',
      keywords: 'Angular, React, TypeScript, Frontend Developer, Egypt',
    });
  }

  ngAfterViewInit() {
    this.initParticles();
    this.initMotion();
  }

  ngOnDestroy() {
    this.destroyParticles();
  }

  scrollToTop() {
    this.motion.scrollTo(0);
    document.querySelector<HTMLElement>('#main')?.focus({ preventScroll: true });
  }

  /** Scroll scenes are an enhancement: start them once the first paint is done. */
  private initMotion() {
    if (typeof window === 'undefined') return;
    const start = () => this.motion.whenReady();
    if ('requestIdleCallback' in window) {
      requestIdleCallback(start, { timeout: 1500 });
    } else {
      setTimeout(start, 600);
    }
  }

  private initParticles() {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Particles are decoration: load them after the page is idle, in their own chunk,
    // and run their animation loop outside Angular so it never triggers change detection.
    const start = () => this.ngZone.runOutsideAngular(() => this.loadParticles());
    if ('requestIdleCallback' in window) {
      requestIdleCallback(start, { timeout: 2000 });
    } else {
      setTimeout(start, 1200);
    }
  }

  private async loadParticles() {
    const isMobile = window.innerWidth < 768;

    const [{ tsParticles }, { loadSlim }] = await Promise.all([
      import('tsparticles-engine'),
      import('tsparticles-slim'),
    ]);
    this.particlesEngine = tsParticles;
    await loadSlim(tsParticles);

    tsParticles.load({
      id: 'tsparticles',
      options: {
        fpsLimit: 60,
        fullScreen: { enable: false },
        particles: {
          number: {
            value: isMobile ? 25 : 55, // Slightly higher global count but still low-cost
          },
          color: {
            value: '#6366f1', // Indigo primary color
          },
          shape: {
            type: 'circle',
          },
          opacity: {
            value: 0.60,
          },
          size: {
            value: { min: 1, max: 2 },
          },
          links: {
            enable: true,
            distance: 120,
            color: '#6366f1',
            opacity: 0.1,
            width: 1,
          },
          move: {
            enable: true,
            speed: 0.5,
            direction: 'none',
            random: false,
            straight: false,
            outModes: {
              default: 'out',
            },
          },
        },
        interactivity: {
          events: {
            onHover: { enable: false },
            onClick: { enable: false },
          },
        },
        detectRetina: true,
        pauseOnBlur: true,
        pauseOnOutsideViewport: true,
      },
    });
  }

  private destroyParticles() {
    if (this.particlesEngine) {
      try {
        const container = this.particlesEngine.dom().find((c: any) => c.id === 'tsparticles');
        if (container) {
          container.destroy();
        }
      } catch (err) {
        console.error('Error destroying particles container:', err);
      }
    }
  }
}
