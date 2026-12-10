import { NgTemplateOutlet } from '@angular/common';
import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';

interface TimelineItem {
  date: string;
  title: string;
  company: string;
  description: string;
  certificateLink?: string;
  iconType: string;
}

/**
 * The journey as a pinned scene: the section holds still while scrolling steps through
 * the three stops. A rail on the left lists them (a line fills as you go, click one to
 * jump); the card on the right swaps to the active stop. With reduced motion there is
 * no pin: the stops are just stacked cards.
 */
@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [NgTemplateOutlet],
  template: `
    <section id="experience" class="exp">
      @if (pinned) {
        <div #stage class="exp__stage">
          <div class="container mx-auto px-6">
            <div class="exp__head">
              <h2 class="exp__title font-display font-bold text-text-main">My Journey</h2>
              <p class="text-text-muted">A timeline of my professional growth and educational background.</p>
            </div>

            <div class="exp__grid">
              <ol class="exp__steps" aria-label="Timeline">
                @for (item of timelineItems; track item.title; let i = $index) {
                  <li class="exp__step" [class.is-active]="i === active()" [class.is-done]="i < active()">
                    <button type="button" class="exp__step-btn" [attr.aria-current]="i === active() ? 'step' : null" (click)="goTo(i)">
                      <span class="exp__dot"><img [src]="icon(item)" alt="" width="28" height="28" /></span>
                      <span class="exp__step-text">
                        <span class="exp__date">{{ item.date }}</span>
                        <span class="exp__step-title">{{ item.title }}</span>
                      </span>
                    </button>
                  </li>
                }
              </ol>

              <div class="exp__cards">
                @for (item of timelineItems; track item.title; let i = $index) {
                  <article class="exp__card" [class.is-active]="i === active()" [attr.inert]="i === active() ? null : ''">
                    <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: item }" />
                  </article>
                }
              </div>
            </div>
          </div>
        </div>
      } @else {
        <div class="container mx-auto px-6 py-12 md:py-24">
          <div class="exp__head">
            <h2 class="exp__title font-display font-bold text-text-main">My Journey</h2>
            <p class="text-text-muted">A timeline of my professional growth and educational background.</p>
          </div>
          <div class="exp__list">
            @for (item of timelineItems; track item.title) {
              <article class="exp__card exp__card--static">
                <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: item }" />
              </article>
            }
          </div>
        </div>
      }
    </section>

    <ng-template #card let-item>
      <span class="exp__card-date">{{ item.date }}</span>
      <h3 class="exp__card-title font-display font-bold text-text-main">{{ item.title }}</h3>
      <h4 class="exp__card-company text-text-muted">{{ item.company }}</h4>
      <p class="exp__card-text text-text-muted">{{ item.description }}</p>
      @if (item.certificateLink) {
        <a
          [href]="item.certificateLink"
          target="_blank"
          rel="noopener"
          [attr.aria-label]="'View certificate for ' + item.title + ' (opens in a new tab)'"
          class="exp__cert"
        >
          View Certificate
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
          </svg>
        </a>
      }
    </ng-template>
  `,
  styles: `
    .exp__stage {
      display: flex;
      align-items: center;
      min-height: 100svh;
      padding-top: 6rem;
      padding-bottom: 2rem;
    }

    .exp__stage > .container {
      width: 100%;
      max-width: 64rem;
    }

    .exp__head {
      margin-bottom: clamp(1.25rem, 4vh, 3rem);
      text-align: center;
    }

    .exp__title {
      margin-bottom: 0.75rem;
      font-size: clamp(2.25rem, 5vw, 4.25rem);
      line-height: 1.05;
      letter-spacing: -0.03em;
    }

    .exp__grid {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      gap: clamp(1.5rem, 4vw, 4rem);
      align-items: center;
    }

    /* ── Rail ── */
    .exp__steps {
      --p: 0;
      position: relative;
      display: grid;
      gap: 1.25rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .exp__steps::before,
    .exp__steps::after {
      content: '';
      position: absolute;
      left: 1.5rem;
      top: 1.5rem;
      bottom: 1.5rem;
      width: 2px;
      margin-left: -1px;
      background: var(--border-main);
    }

    .exp__steps::after {
      background: var(--primary-500);
      transform: scaleY(var(--p));
      transform-origin: top;
    }

    .exp__step-btn {
      position: relative;
      display: flex;
      align-items: center;
      gap: 1rem;
      width: 100%;
      padding: 0;
      text-align: left;
      border-radius: 12px;
      opacity: 0.55;
      transition: opacity 0.3s ease;
    }

    .exp__step.is-active .exp__step-btn,
    .exp__step.is-done .exp__step-btn,
    .exp__step-btn:hover {
      opacity: 1;
    }

    .exp__dot {
      position: relative;
      z-index: 1;
      display: grid;
      flex: none;
      place-items: center;
      width: 3rem;
      height: 3rem;
      border: 2px solid var(--border-main);
      border-radius: 9999px;
      background: var(--bg-main);
      transition:
        border-color 0.3s ease,
        box-shadow 0.3s ease;
    }

    .exp__step.is-active .exp__dot,
    .exp__step.is-done .exp__dot {
      border-color: var(--primary-500);
    }

    .exp__step.is-active .exp__dot {
      box-shadow: 0 0 0 6px rgb(59 130 246 / 0.15);
    }

    .exp__dot img {
      width: 1.75rem;
      height: 1.75rem;
    }

    .exp__step-text {
      display: grid;
      gap: 0.15rem;
      min-width: 0;
    }

    .exp__date {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--primary-500);
    }

    .exp__step-title {
      font-weight: 600;
      line-height: 1.25;
      color: var(--text-main);
    }

    /* ── Cards: all stacked in one cell, so the tallest sets the height ── */
    .exp__cards {
      display: grid;
    }

    .exp__card {
      grid-area: 1 / 1;
      padding: clamp(1.5rem, 3vw, 2.5rem);
      border: 1px solid var(--border-main);
      border-radius: 1.5rem;
      background: var(--bg-card);
      opacity: 0;
      visibility: hidden;
      translate: 0 18px;
      transition:
        opacity 0.4s ease,
        translate 0.6s cubic-bezier(0.16, 1, 0.3, 1),
        visibility 0s 0.4s;
    }

    .exp__card.is-active {
      opacity: 1;
      visibility: visible;
      translate: 0 0;
      transition-delay: 0.12s, 0.12s, 0s;
    }

    .exp__card--static {
      grid-area: auto;
      opacity: 1;
      visibility: visible;
      translate: none;
    }

    .exp__list {
      display: grid;
      gap: 1.5rem;
      max-width: 40rem;
      margin: 0 auto;
    }

    .exp__card-date {
      display: block;
      margin-bottom: 0.5rem;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--primary-500);
    }

    .exp__card-title {
      font-size: clamp(1.375rem, 2.6vw, 2rem);
      line-height: 1.15;
      letter-spacing: -0.02em;
    }

    .exp__card-company {
      margin: 0.35rem 0 1rem;
      font-size: 1rem;
    }

    .exp__card-text {
      font-size: clamp(0.9375rem, 1.1vw, 1.0625rem);
      line-height: 1.65;
    }

    .exp__cert {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 1.25rem;
      padding: 0.5rem 0;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--primary-500);
    }

    @media (max-width: 767px) {
      .exp__stage {
        padding-top: 5rem;
      }

      .exp__head p {
        font-size: 0.9375rem;
      }

      .exp__grid {
        grid-template-columns: minmax(0, 1fr);
        gap: 1.25rem;
      }

      .exp__steps {
        gap: 0.5rem;
      }

      .exp__steps::before,
      .exp__steps::after {
        left: 1.125rem;
        top: 1.125rem;
        bottom: 1.125rem;
      }

      .exp__dot {
        width: 2.25rem;
        height: 2.25rem;
      }

      .exp__dot img {
        width: 1.25rem;
        height: 1.25rem;
      }

      .exp__step-title {
        font-size: 0.875rem;
      }

      .exp__card {
        padding: 1.25rem;
      }
    }
  `,
})
export class ExperienceComponent implements AfterViewInit, OnDestroy {
  private ngZone = inject(NgZone);
  private motion = inject(MotionService);
  private stage = viewChild<ElementRef<HTMLElement>>('stage');
  private trigger?: { start: number; end: number };
  private revert?: () => void;

  /** With motion allowed the section pins and steps with the scroll. */
  readonly pinned = typeof window !== 'undefined' && !this.motion.prefersReducedMotion;
  readonly active = signal(0);

  ngAfterViewInit() {
    const stage = this.stage()?.nativeElement;
    if (!stage) return;
    this.motion.whenReady().then((kit) => {
      if (!kit) return;
      this.ngZone.runOutsideAngular(() => {
        const { gsap, ScrollTrigger } = kit;
        const steps = stage.querySelector<HTMLElement>('.exp__steps');
        const count = this.timelineItems.length;
        const ctx = gsap.context(() => {
          this.trigger = ScrollTrigger.create({
            trigger: stage,
            start: 'top top',
            end: `+=${count * 55}%`,
            pin: true,
            onUpdate: (self) => {
              steps?.style.setProperty('--p', self.progress.toFixed(3));
              const index = Math.min(count - 1, Math.floor(self.progress * count));
              if (index !== this.active()) this.ngZone.run(() => this.active.set(index));
            },
          });
        }, stage);
        this.revert = () => ctx.revert();
      });
    });
  }

  ngOnDestroy() {
    this.revert?.();
  }

  icon(item: TimelineItem): string {
    return `img/${item.iconType}.webp`;
  }

  /** Clicking a stop scrolls to the part of the pinned stretch that belongs to it. */
  goTo(index: number) {
    const trigger = this.trigger;
    if (!trigger) return this.active.set(index);
    const share = (index + 0.5) / this.timelineItems.length;
    this.motion.scrollTo(trigger.start + (trigger.end - trigger.start) * share);
  }

  timelineItems: TimelineItem[] = [
    {
      date: '2025 - Present',
      title: 'Frontend Developer',
      company: 'Suez Canal Bank',
      description:
        'Working as a Frontend Developer, contributing to the modernization of internal portals and banking applications using Angular.',
      certificateLink: undefined,
      iconType: 'work',
    },
    {
      date: '2024 - 2025',
      title: '9-Month Scholarship Participant',
      company: 'Information Technology Institute (ITI)',
      description:
        'Intensive professional training program in the Web User Interface track, Gained hands-on experience in Angular, React, Node.js, and UI/UX principles, with a strong focus on building responsive, scalable, and high-quality web applications.',
      certificateLink:
        'https://drive.google.com/file/d/1RwC_DQP3PpgfZ-SPduEiwSH0TyUkFXzr/view?usp=sharing',
      iconType: 'programming',
    },
    {
      date: '2018 - 2022',
      title: 'Computer and Information Science Graduate',
      company: 'Ain Shams University',
      description:
        "Earned my Bachelor's degree with a focus on Computer Science. Built a strong foundation in algorithms, data structures, and software engineering principles.",
      certificateLink: 'https://drive.google.com/file/d/1Q9mgBDCMZjTKROsl9-8hAwb9tm7fj1Bd/view',
      iconType: 'graduated',
    },
  ];
}
