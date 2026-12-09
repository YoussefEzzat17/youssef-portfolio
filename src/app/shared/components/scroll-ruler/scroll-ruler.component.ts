import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, signal, viewChild } from '@angular/core';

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

/**
 * A measuring-tape strip on the right edge that shows how far down the page the
 * visitor is and which section they are in. Pure decoration for pointer users on
 * wide screens; the navbar stays the way to navigate.
 */
@Component({
  selector: 'app-scroll-ruler',
  standalone: true,
  template: `
    <div class="ruler" aria-hidden="true">
      <div #track class="ruler__track">
        @for (mark of marks(); track mark.id) {
          <span class="ruler__section" [style.top.%]="mark.at * 100"></span>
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

    .ruler {
      position: fixed;
      top: 50%;
      right: 1.25rem;
      z-index: 30;
      height: 56vh;
      translate: 0 -50%;
      pointer-events: none;
      color: var(--text-muted);
    }

    .ruler__track {
      position: relative;
      width: 14px;
      height: 100%;
      /* Minor ticks every 2% of the track, drawn by the browser, not the DOM. */
      background: repeating-linear-gradient(
        to bottom,
        currentColor 0 1px,
        transparent 1px 2%
      );
      background-size: 6px 100%;
      background-repeat: no-repeat;
      background-position: right top;
      opacity: 0.55;
    }

    .ruler__section {
      position: absolute;
      right: 0;
      width: 14px;
      height: 1px;
      background: currentColor;
    }

    .ruler__marker {
      position: absolute;
      top: 0;
      right: 0;
      width: 22px;
      height: 2px;
      border-radius: 2px;
      background: var(--primary-500);
      will-change: transform;
    }

    .ruler__label {
      position: absolute;
      right: 30px;
      top: 50%;
      translate: 0 -50%;
      font-family: 'Outfit Variable', 'Outfit', system-ui, sans-serif;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      white-space: nowrap;
      color: var(--primary-500);
    }
  `,
})
export class ScrollRulerComponent implements AfterViewInit, OnDestroy {
  private ngZone = inject(NgZone);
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

      const update = () => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        const height = this.track().nativeElement.clientHeight;
        this.marker().nativeElement.style.transform = `translate3d(0, ${progress * height}px, 0)`;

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
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const marks = SECTIONS.flatMap((section) => {
          const el = document.getElementById(section.id);
          if (!el || max <= 0) return [];
          const top = el.getBoundingClientRect().top + window.scrollY;
          return [{ ...section, top, at: Math.min(1, Math.max(0, top / max)) }];
        });
        this.ngZone.run(() => this.marks.set(marks));
        update();
      };

      // Sections grow as images load and scenes pin, so remeasure when the page resizes.
      const resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(document.body);
      window.addEventListener('scroll', schedule, { passive: true });
      measure();

      this.cleanup = () => {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        window.removeEventListener('scroll', schedule);
      };
    });
  }

  ngOnDestroy() {
    this.cleanup?.();
  }
}
