import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { MotionService } from '../../../core/services/motion.service';

interface SectionMark {
  id: string;
  label: string;
  /** Where the section starts, as a fraction of the scrollable height. */
  at: number;
  /** Where the section starts on the page, in pixels. */
  top: number;
}

const SECTIONS: ReadonlyArray<Pick<SectionMark, 'id' | 'label'>> = [
  { id: 'home', label: 'Intro' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Work' },
  { id: 'experience', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

/** Pointer travel (px) before a press on the ruler turns into a drag. */
const DRAG_THRESHOLD = 3;

/**
 * The page's scrollbar on wide screens: a measuring-tape strip down the right edge
 * that replaces the browser's own (hidden in styles.css at the same breakpoint).
 * It shows progress and the current section; click to jump, drag to scrub. Hover
 * reveals every section's name beside its tick. Keyboard scrolling stays native.
 */
@Component({
  selector: 'app-scroll-ruler',
  standalone: true,
  template: `
    <div
      #ruler
      class="ruler"
      role="scrollbar"
      aria-controls="main"
      aria-orientation="vertical"
      aria-label="Page scroll position"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="0"
    >
      <div #track class="ruler__track">
        @for (mark of marks(); track mark.id) {
          <span class="ruler__section" [style.top.%]="mark.at * 100">
            <span class="ruler__name">{{ mark.label }}</span>
          </span>
        }
        <div #marker class="ruler__marker">
          <span #label class="ruler__label"></span>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: none;
    }

    @media (min-width: 1024px) {
      :host {
        display: block;
      }
    }

    /* The hit area is wider than what is drawn, like a real scrollbar gutter. */
    .ruler {
      position: fixed;
      top: 6rem;
      bottom: 1.75rem;
      right: 0;
      z-index: 30;
      width: 3rem;
      padding-right: 1.25rem;
      display: flex;
      justify-content: flex-end;
      cursor: pointer;
      touch-action: none;
      user-select: none;
      color: var(--text-muted);
    }

    .ruler.is-dragging {
      cursor: grabbing;
    }

    .ruler__track {
      position: relative;
      width: 14px;
      height: 100%;
    }

    /* Minor ticks every 1.5% of the track, drawn by the browser, not the DOM. */
    .ruler__track::before {
      content: '';
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(to bottom, currentColor 0 1px, transparent 1px 1.5%);
      background-size: 6px 100%;
      background-repeat: no-repeat;
      background-position: right top;
      opacity: 0.45;
      transition: opacity 0.2s ease;
    }

    .ruler:hover .ruler__track::before {
      opacity: 0.8;
    }

    .ruler__section {
      position: absolute;
      right: 0;
      width: 14px;
      height: 1px;
      background: currentColor;
      opacity: 0.8;
    }

    .ruler__name {
      position: absolute;
      right: 22px;
      top: 50%;
      translate: 6px -50%;
      font-family: 'Outfit Variable', 'Outfit', system-ui, sans-serif;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      white-space: nowrap;
      color: var(--text-muted);
      opacity: 0;
      transition:
        opacity 0.2s ease,
        translate 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      pointer-events: none;
    }

    .ruler:hover .ruler__name {
      opacity: 1;
      translate: 0 -50%;
    }

    .ruler__marker {
      position: absolute;
      top: 0;
      right: 0;
      width: 24px;
      height: 3px;
      margin-top: -1px;
      border-radius: 3px;
      background: var(--primary-500);
      will-change: transform;
      transition: width 0.2s ease;
    }

    .ruler:hover .ruler__marker {
      width: 30px;
    }

    .ruler__label {
      position: absolute;
      right: 34px;
      top: 50%;
      translate: 0 -50%;
      font-family: 'Outfit Variable', 'Outfit', system-ui, sans-serif;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      white-space: nowrap;
      color: var(--primary-500);
      transition: opacity 0.2s ease;
    }

    /* On hover every section is named; the moving label would only repeat one. */
    .ruler:hover .ruler__label {
      opacity: 0;
    }
  `,
})
export class ScrollRulerComponent implements AfterViewInit, OnDestroy {
  private ngZone = inject(NgZone);
  private motion = inject(MotionService);
  private ruler = viewChild.required<ElementRef<HTMLElement>>('ruler');
  private track = viewChild.required<ElementRef<HTMLElement>>('track');
  private marker = viewChild.required<ElementRef<HTMLElement>>('marker');
  private label = viewChild.required<ElementRef<HTMLElement>>('label');

  marks = signal<SectionMark[]>([]);
  private cleanup?: () => void;

  ngAfterViewInit() {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(min-width: 1024px)').matches) return;

    this.ngZone.runOutsideAngular(() => {
      let frame = 0;
      let current = '';
      let percent = -1;
      const ruler = this.ruler().nativeElement;
      const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

      const update = () => {
        frame = 0;
        const max = maxScroll();
        const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        const height = this.track().nativeElement.clientHeight;
        this.marker().nativeElement.style.transform = `translate3d(0, ${progress * height}px, 0)`;

        const rounded = Math.round(progress * 100);
        if (rounded !== percent) {
          percent = rounded;
          ruler.setAttribute('aria-valuenow', String(rounded));
        }

        // A section counts as current once its top passes the upper part of the screen.
        const line = window.scrollY + window.innerHeight * 0.4;
        const active = [...this.marks()].reverse().find((mark) => mark.top <= line) ?? this.marks()[0];
        if (active && active.label !== current) {
          current = active.label;
          this.label().nativeElement.textContent = current;
        }
      };
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      const measure = () => {
        const max = maxScroll();
        const marks = SECTIONS.flatMap((section) => {
          const el = document.getElementById(section.id);
          if (!el || max <= 0) return [];
          const top = el.getBoundingClientRect().top + window.scrollY;
          return [{ ...section, top, at: Math.min(1, Math.max(0, top / max)) }];
        });
        this.ngZone.run(() => this.marks.set(marks));
        update();
      };

      // ── Click to jump, drag to scrub ──
      const scrollFor = (clientY: number) => {
        const box = this.track().nativeElement.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (clientY - box.top) / box.height));
        return ratio * maxScroll();
      };
      let pressY = 0;
      let dragging = false;
      const onDown = (event: PointerEvent) => {
        if (event.button !== 0) return;
        event.preventDefault();
        ruler.setPointerCapture(event.pointerId);
        pressY = event.clientY;
        dragging = false;
        this.motion.scrollTo(scrollFor(event.clientY));
      };
      const onMove = (event: PointerEvent) => {
        if (!ruler.hasPointerCapture(event.pointerId)) return;
        if (!dragging && Math.abs(event.clientY - pressY) < DRAG_THRESHOLD) return;
        dragging = true;
        ruler.classList.add('is-dragging');
        this.motion.scrollTo(scrollFor(event.clientY), { immediate: true });
      };
      const onUp = (event: PointerEvent) => {
        if (ruler.hasPointerCapture(event.pointerId)) ruler.releasePointerCapture(event.pointerId);
        dragging = false;
        ruler.classList.remove('is-dragging');
      };

      ruler.addEventListener('pointerdown', onDown);
      ruler.addEventListener('pointermove', onMove);
      ruler.addEventListener('pointerup', onUp);
      ruler.addEventListener('pointercancel', onUp);

      // Sections grow as images load and scenes pin, so remeasure when the page resizes.
      const resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(document.body);
      window.addEventListener('scroll', schedule, { passive: true });
      measure();

      this.cleanup = () => {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        window.removeEventListener('scroll', schedule);
        ruler.removeEventListener('pointerdown', onDown);
        ruler.removeEventListener('pointermove', onMove);
        ruler.removeEventListener('pointerup', onUp);
        ruler.removeEventListener('pointercancel', onUp);
      };
    });
  }

  ngOnDestroy() {
    this.cleanup?.();
  }
}
