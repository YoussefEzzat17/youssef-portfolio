import { AfterViewInit, Component, ElementRef, NgZone, inject, signal, viewChild } from '@angular/core';

/** Must match the selector the navbar logo can be found by. */
const NAV_LOGO = 'nav a[aria-label^="Youssef Ezzat"] > div';
const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const EASE_IN_OUT = 'cubic-bezier(0.76, 0, 0.24, 1)';

/**
 * First-visit intro: the YE. mark appears in the middle of the screen, then flies
 * into the navbar logo's place while the cover fades and the hero plays in.
 *
 * index.html decides whether it runs (first visit this session, no #section link,
 * no reduced motion) by adding `intro-running` to <html> before Angular boots,
 * so the hero and navbar can hold still until the hand-off. It never blocks
 * content for long: about 1.4 s, once per session.
 */
@Component({
  selector: 'app-intro',
  standalone: true,
  template: `
    @if (running()) {
      <div class="intro" aria-hidden="true">
        <div #cover class="intro__cover"></div>
        <div #mark class="intro__mark font-display">
          <span class="text-primary-600">Y</span><span class="intro__e text-text-main">E</span
          ><span class="text-primary-600 intro__dot">.</span>
        </div>
      </div>
    }
  `,
  styles: `
    .intro {
      position: fixed;
      inset: 0;
      z-index: 70;
      pointer-events: none;
    }

    .intro__cover {
      position: absolute;
      inset: 0;
      background: var(--bg-main);
    }

    .intro__mark {
      position: absolute;
      top: 50%;
      left: 50%;
      translate: -50% -50%;
      display: flex;
      align-items: center;
      font-size: 6rem;
      font-weight: 700;
      line-height: 1;
      opacity: 0;
    }

    .intro__e {
      margin-left: -2px;
      padding-inline-start: 0.25rem;
    }

    .intro__dot {
      margin-left: 0.25rem;
    }
  `,
})
export class IntroComponent implements AfterViewInit {
  private ngZone = inject(NgZone);
  private mark = viewChild<ElementRef<HTMLElement>>('mark');
  private cover = viewChild<ElementRef<HTMLElement>>('cover');

  readonly running = signal(typeof document !== 'undefined' && document.documentElement.classList.contains('intro-running'));

  ngAfterViewInit() {
    if (!this.running()) return;
    this.ngZone.runOutsideAngular(() => this.play());
  }

  private async play() {
    const mark = this.mark()?.nativeElement;
    const cover = this.cover()?.nativeElement;
    if (!mark || !cover || typeof mark.animate !== 'function') return this.finish();

    try {
      await mark.animate(
        [
          { opacity: 0, transform: 'scale(0.82)', filter: 'blur(8px)' },
          { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' },
        ],
        { duration: 520, easing: EASE_OUT, fill: 'forwards' },
      ).finished;
      await new Promise((resolve) => setTimeout(resolve, 180));

      const target = document.querySelector<HTMLElement>(NAV_LOGO);
      if (target) {
        // FLIP on the "Y": the two marks have different line boxes, so match the
        // letter itself, scaling about its top-left corner and moving it onto the
        // navbar's "Y".
        const box = mark.getBoundingClientRect();
        const from = (mark.firstElementChild as HTMLElement).getBoundingClientRect();
        const to = (target.firstElementChild as HTMLElement).getBoundingClientRect();
        const scale = to.height / from.height;
        const dx = to.left - from.left;
        const dy = to.top - from.top;
        mark.style.transformOrigin = `${from.left - box.left}px ${from.top - box.top}px`;
        cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 560, delay: 220, easing: 'ease-out', fill: 'forwards' });
        await mark.animate(
          [{ transform: 'translate(0, 0) scale(1)' }, { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }],
          { duration: 780, easing: EASE_IN_OUT, fill: 'forwards' },
        ).finished;
      } else {
        await cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished;
      }
    } catch {
      // An interrupted animation must never leave the cover over the page.
    }
    this.finish();
  }

  private finish() {
    document.documentElement.classList.remove('intro-running');
    try {
      sessionStorage.setItem('intro-seen', '1');
    } catch {
      // Private mode: the intro simply plays again next time.
    }
    this.ngZone.run(() => this.running.set(false));
  }
}
