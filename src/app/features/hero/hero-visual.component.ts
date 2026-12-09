import {
  Component,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  signal,
  NgZone,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';

interface CodeToken {
  text: string;
  cls: string;
}

@Component({
  selector: 'app-hero-visual',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div #tiltCard class="editor">
      <div class="rounded-xl border border-white/10 bg-[#0b0e14] shadow-2xl shadow-black/50 overflow-hidden">
        <div class="flex items-center gap-2 px-4 py-3 bg-white/5 border-b border-white/10">
          <span class="w-3 h-3 rounded-full bg-[#ff5f56]"></span>
          <span class="w-3 h-3 rounded-full bg-[#ffbd2e]"></span>
          <span class="w-3 h-3 rounded-full bg-[#27c93f]"></span>
          <span class="ml-3 text-xs font-mono text-slate-400">developer.ts</span>
        </div>

        <!-- Fixed height so typing never moves the layout -->
        <div class="editor__code px-5 py-5 text-[12.5px] font-mono leading-[1.55] overflow-hidden">
          @for (line of codeLines; track $index) {
            @if ($index < visibleLineCount()) {
              <div class="whitespace-pre">
                @for (token of line; track $index) {
                  <span [class]="token.cls">{{ token.text }}</span>
                }
                @if ($index === visibleLineCount() - 1) {
                  <span class="editor__caret" aria-hidden="true"></span>
                }
              </div>
            }
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      perspective: 1200px;
    }

    .editor {
      width: 100%;
      max-width: 30rem;
      margin-inline: auto;
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .editor__code {
      height: 20.75rem;
    }

    /* Short laptop screens: a slightly smaller editor so the hero fits in one view. */
    @media (min-width: 1024px) and (max-height: 820px) {
      .editor__code {
        height: 18.75rem;
        font-size: 11.5px;
        line-height: 1.5;
      }
    }

    .editor__caret {
      display: inline-block;
      width: 2px;
      height: 1.1em;
      margin-left: 2px;
      vertical-align: text-bottom;
      background: var(--primary-400);
      animation: editor-caret 1s step-end infinite;
    }

    @keyframes editor-caret {
      50% {
        opacity: 0;
      }
    }
  `,
})
export class HeroVisualComponent implements AfterViewInit, OnDestroy {
  @ViewChild('tiltCard') private cardRef!: ElementRef<HTMLDivElement>;

  private ngZone = inject(NgZone);

  visibleLineCount = signal(0);

  private typeIntervalId?: ReturnType<typeof setInterval>;
  private loopTimeoutId?: ReturnType<typeof setTimeout>;
  private visibility?: IntersectionObserver;
  private removeTilt?: () => void;

  readonly codeLines: CodeToken[][] = [
    [
      { text: 'class ', cls: 'text-purple-400' },
      { text: 'Developer', cls: 'text-primary-300' },
      { text: ' {', cls: 'text-slate-400' },
    ],
    [
      { text: '  constructor', cls: 'text-emerald-300' },
      { text: '() {', cls: 'text-slate-400' },
    ],
    [
      { text: '    this.name', cls: 'text-sky-300' },
      { text: ' = ', cls: 'text-slate-400' },
      { text: "'Youssef Ezzat'", cls: 'text-amber-300' },
      { text: ';', cls: 'text-slate-400' },
    ],
    [
      { text: '    this.role', cls: 'text-sky-300' },
      { text: ' = ', cls: 'text-slate-400' },
      { text: "'Frontend Developer'", cls: 'text-amber-300' },
      { text: ';', cls: 'text-slate-400' },
    ],
    [
      { text: '    this.stack', cls: 'text-sky-300' },
      { text: ' = [', cls: 'text-slate-400' },
    ],
    [
      { text: "      'Angular'", cls: 'text-amber-300' },
      { text: ',', cls: 'text-slate-400' },
    ],
    [
      { text: "      'TypeScript'", cls: 'text-amber-300' },
      { text: ',', cls: 'text-slate-400' },
    ],
    [{ text: "      'RxJS'", cls: 'text-amber-300' }],
    [{ text: '    ];', cls: 'text-slate-400' }],
    [{ text: '  }', cls: 'text-slate-400' }],
    [{ text: '', cls: '' }],
    [
      { text: '  build', cls: 'text-emerald-300' },
      { text: 'UI() {', cls: 'text-slate-400' },
    ],
    [
      { text: '    return ', cls: 'text-purple-400' },
      { text: "'Clean, fast, pixel-perfect'", cls: 'text-amber-300' },
      { text: ';', cls: 'text-slate-400' },
    ],
    [{ text: '  }', cls: 'text-slate-400' }],
    [{ text: '}', cls: 'text-slate-400' }],
  ];

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    this.ngZone.runOutsideAngular(() => {
      // Type only while the editor is on screen; a hidden loop would keep waking Angular.
      if (typeof IntersectionObserver === 'undefined') {
        this.startTypingLoop();
      } else {
        this.visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? this.startTypingLoop() : this.stopTypingLoop()));
        this.visibility.observe(this.cardRef.nativeElement);
      }
      this.bindTilt();
    });
  }

  private startTypingLoop(): void {
    if (this.typeIntervalId || this.loopTimeoutId) return;
    const totalLines = this.codeLines.length;

    const typeNext = () => {
      this.loopTimeoutId = undefined;
      this.typeIntervalId = setInterval(() => {
        this.ngZone.run(() => {
          const next = this.visibleLineCount() + 1;
          this.visibleLineCount.set(next);
          if (next >= totalLines) {
            clearInterval(this.typeIntervalId);
            this.typeIntervalId = undefined;
            this.loopTimeoutId = setTimeout(() => {
              this.ngZone.run(() => this.visibleLineCount.set(0));
              typeNext();
            }, 3200);
          }
        });
      }, 220);
    };

    typeNext();
  }

  private stopTypingLoop(): void {
    clearInterval(this.typeIntervalId);
    clearTimeout(this.loopTimeoutId);
    this.typeIntervalId = undefined;
    this.loopTimeoutId = undefined;
  }

  /** Mouse tilt, written straight to the element so moving the mouse never runs change detection. */
  private bindTilt(): void {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = this.cardRef.nativeElement;
    const move = (event: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateX(${-y * 12}deg) rotateY(${x * 12}deg)`;
    };
    const leave = () => (card.style.transform = '');
    card.addEventListener('mousemove', move);
    card.addEventListener('mouseleave', leave);
    this.removeTilt = () => {
      card.removeEventListener('mousemove', move);
      card.removeEventListener('mouseleave', leave);
    };
  }

  ngOnDestroy(): void {
    this.stopTypingLoop();
    this.visibility?.disconnect();
    this.removeTilt?.();
  }
}
