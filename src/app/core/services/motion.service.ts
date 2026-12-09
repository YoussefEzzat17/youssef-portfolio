import { Injectable, NgZone, OnDestroy, inject, signal } from '@angular/core';
import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

export interface MotionKit {
  gsap: typeof Gsap;
  ScrollTrigger: typeof ScrollTriggerType;
}

/**
 * Loads the scroll-motion stack (GSAP, ScrollTrigger and, on desktop, Lenis) after
 * the first paint, in its own chunks, and runs it outside Angular so scroll frames
 * never trigger change detection.
 *
 * Scenes ask for the kit with `whenReady()`; it resolves to null when motion is off
 * (reduced motion, or no browser), and the page then stays in its static layout.
 */
@Injectable({ providedIn: 'root' })
export class MotionService implements OnDestroy {
  private ngZone = inject(NgZone);
  private lenis?: Lenis;
  private kit?: Promise<MotionKit | null>;

  /** True once scroll scenes are running; components use it to switch layouts. */
  readonly active = signal(false);

  /** Smooth scrolling and pinned scenes only make sense with a real mouse on a wide screen. */
  get isDesktop(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches;
  }

  get prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  whenReady(): Promise<MotionKit | null> {
    this.kit ??= this.load();
    return this.kit;
  }

  /** Scrolls to a section or to the top, through Lenis when it is running. */
  scrollTo(target: string | number, options: { immediate?: boolean } = {}) {
    if (typeof window === 'undefined') return;
    if (this.lenis) {
      // Lenis already honours the CSS scroll-padding-top that clears the fixed navbar.
      this.lenis.scrollTo(target, { immediate: options.immediate });
      return;
    }
    const behavior: ScrollBehavior = options.immediate || this.prefersReducedMotion ? 'auto' : 'smooth';
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior });
    }
  }

  /** Freezes smooth scrolling while a dialog owns the wheel, and resumes it after. */
  lock() {
    this.lenis?.stop();
  }

  unlock() {
    this.lenis?.start();
  }

  ngOnDestroy() {
    this.lenis?.destroy();
  }

  private async load(): Promise<MotionKit | null> {
    if (typeof window === 'undefined' || this.prefersReducedMotion) return null;

    return this.ngZone.runOutsideAngular(async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      gsap.registerPlugin(ScrollTrigger);

      if (this.isDesktop) {
        const { default: LenisCtor } = await import('lenis');
        const lenis = new LenisCtor({ anchors: true, lerp: 0.1 });
        // One clock for both: Lenis moves the page, ScrollTrigger reads the new position.
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
        this.lenis = lenis;
      }

      this.ngZone.run(() => this.active.set(true));
      return { gsap, ScrollTrigger };
    });
  }
}
