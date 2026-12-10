import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, viewChild } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';

interface TimelineItem {
  date: string;
  title: string;
  company: string;
  description: string;
  certificateLink?: string;
  iconType: string;
  /** Short chips taken from the description. */
  tags: string[];
}

/**
 * The classic zigzag timeline, now alive on scroll: a line fills with colour as you read
 * down it, each stop lights up when the line reaches it, and its card slides in from its
 * own side (from below on phones), sharpening as it settles. Without motion (reduced
 * motion) nothing is hidden or animated: it is the plain timeline.
 */
@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [RevealDirective],
  template: `
    <section id="experience" class="py-12 md:py-24">
      <div class="container mx-auto px-6">
        <div class="text-center mb-20">
          <h2 appReveal class="tl__title font-display font-bold text-text-main">My Journey</h2>
          <p appReveal [delay]="100" class="text-text-muted max-w-2xl mx-auto">
            A timeline of my professional growth and educational background.
          </p>
        </div>

        <div #timeline class="max-w-4xl mx-auto relative">
          <!-- Centre line, and the coloured line that fills it as you scroll -->
          <div class="absolute left-0 md:left-1/2 top-0 bottom-0 w-px bg-border-main md:-translate-x-1/2"></div>
          <div class="absolute left-0 md:left-1/2 top-0 bottom-0 w-[3px] -ml-px md:ml-0 md:-translate-x-1/2" aria-hidden="true">
            <div #fill class="tl__fill h-full w-full origin-top rounded-full"></div>
          </div>

          <div class="space-y-12">
            @for (item of timelineItems; track item.title; let i = $index) {
              <div
                class="tl__item relative flex flex-col md:flex-row items-center"
                [class.md:flex-row-reverse]="i % 2 !== 0"
                [attr.data-side]="i % 2 === 0 ? 'left' : 'right'"
              >
                <!-- Icon -->
                <div
                  class="absolute -left-2 md:left-1/2 w-8 h-8 bg-bg-main rounded-full md:-translate-x-1/2 z-10 flex items-center justify-center"
                >
                  <span class="tl__ring" aria-hidden="true"></span>
                  <img [src]="'img/' + item.iconType + '.webp'" alt="" width="28" height="28" class="relative w-7 h-7" />
                </div>

                <!-- Content card -->
                <div class="tl__side relative w-full md:w-[45%] pl-8 md:pl-0">
                  <span class="tl__link" aria-hidden="true"></span>
                  <div class="tl__card p-8 bg-bg-card border border-border-main rounded-3xl">
                    <span class="tl__date text-xs font-bold uppercase tracking-widest mb-2 block">{{ item.date }}</span>
                    <h3 class="text-xl font-display mb-1">{{ item.title }}</h3>
                    <h4 class="text-text-muted text-sm mb-4">{{ item.company }}</h4>
                    <p class="text-sm text-text-muted leading-relaxed">{{ item.description }}</p>
                    <ul class="tl__tags" aria-label="Skills used">
                      @for (tag of item.tags; track tag) {
                        <li class="tl__tag">{{ tag }}</li>
                      }
                    </ul>

                    @if (item.certificateLink) {
                      <div class="mt-6 pt-4 border-t border-border-main/50 flex justify-end">
                        <a
                          [href]="item.certificateLink"
                          target="_blank"
                          rel="noopener"
                          [attr.aria-label]="'View certificate for ' + item.title + ' (opens in a new tab)'"
                          class="inline-flex items-center gap-2 py-2 text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors duration-300 group"
                        >
                          View Certificate
                          <svg
                            class="w-4 h-4 transform group-hover:translate-x-1 group-hover:-translate-y-0.5 transition-transform duration-300"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="2.5"
                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                            ></path>
                          </svg>
                        </a>
                      </div>
                    }
                  </div>
                </div>

                <!-- Empty space for desktop layout -->
                <div class="hidden md:block w-[10%]"></div>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .tl__title {
      margin-bottom: 1rem;
      font-size: clamp(2.25rem, 5vw, 4.25rem);
      line-height: 1.05;
      letter-spacing: -0.03em;
    }

    .tl__tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin: 1.25rem 0 0;
      padding: 0;
      list-style: none;
    }

    .tl__tag {
      padding: 0.25rem 0.7rem;
      border: 1px solid var(--border-main);
      border-radius: 9999px;
      font-size: 0.6875rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: var(--text-muted);
      transition:
        border-color 0.5s ease,
        color 0.5s ease;
    }

    .tl__item.is-lit .tl__tag {
      border-color: rgb(59 130 246 / 0.4);
      color: var(--text-main);
    }

    /* A short bar from the line to the card; it draws itself when the stop lights up. */
    .tl__link {
      position: absolute;
      top: 50%;
      left: 0;
      width: 2rem;
      height: 2px;
      background: linear-gradient(to right, var(--primary-500), #a855f7);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s;
    }

    .tl__item.is-lit .tl__link {
      transform: scaleX(1);
    }

    @media (min-width: 768px) {
      .tl__link {
        width: 11%;
      }

      [data-side='left'] .tl__link {
        left: auto;
        right: -11%;
        transform-origin: right;
      }

      [data-side='right'] .tl__link {
        left: -11%;
        transform-origin: left;
      }
    }

    .tl__fill {
      background: linear-gradient(to bottom, var(--primary-500), #a855f7);
      box-shadow: 0 0 18px rgb(99 102 241 / 0.55);
    }

    .tl__date {
      color: var(--text-muted);
      transition: color 0.5s ease;
    }

    .tl__card {
      transition:
        border-color 0.5s ease,
        box-shadow 0.5s ease;
    }

    /* The ring round each icon, and the card, take the line's colour once it has arrived. */
    .tl__ring {
      position: absolute;
      inset: -6px;
      border: 2px solid var(--border-main);
      border-radius: 9999px;
      transition:
        border-color 0.5s ease,
        box-shadow 0.5s ease,
        scale 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .tl__item.is-lit .tl__ring {
      border-color: var(--primary-500);
      box-shadow: 0 0 0 5px rgb(59 130 246 / 0.15), 0 0 20px rgb(99 102 241 / 0.5);
      scale: 1.15;
    }

    .tl__item.is-lit .tl__date {
      color: var(--primary-500);
    }

    .tl__item.is-lit .tl__card {
      border-color: rgb(59 130 246 / 0.45);
      box-shadow: 0 24px 60px -34px rgb(59 130 246 / 0.7);
    }
  `,
})
export class ExperienceComponent implements AfterViewInit, OnDestroy {
  private ngZone = inject(NgZone);
  private motion = inject(MotionService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private timeline = viewChild.required<ElementRef<HTMLElement>>('timeline');
  private fill = viewChild.required<ElementRef<HTMLElement>>('fill');
  private revert?: () => void;

  ngAfterViewInit() {
    this.motion.whenReady().then((kit) => {
      if (!kit) return;
      this.ngZone.runOutsideAngular(() => {
        const { gsap, ScrollTrigger } = kit;
        const mm = gsap.matchMedia(this.host.nativeElement);
        mm.add({ wide: '(min-width: 768px)' }, (context) => {
          const wide = !!context.conditions?.['wide'];
          const items = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('.tl__item'));

          // The coloured line grows as the reading line (65% down the screen) moves down it.
          gsap.fromTo(
            this.fill().nativeElement,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: { trigger: this.timeline().nativeElement, start: 'top 65%', end: 'bottom 65%', scrub: 0.4 },
            },
          );

          for (const item of items) {
            const card = item.querySelector<HTMLElement>('.tl__card');
            if (!card) continue;
            const side = item.dataset['side'] === 'left' ? -1 : 1;
            // Cards arrive from their own side; on phones, from below.
            gsap.fromTo(
              card,
              { opacity: 0, x: wide ? side * 110 : 0, y: wide ? 36 : 60, scale: 0.94, filter: 'blur(8px)' },
              {
                opacity: 1,
                x: 0,
                y: 0,
                scale: 1,
                filter: 'blur(0px)',
                ease: 'power2.out',
                scrollTrigger: { trigger: item, start: 'top 90%', end: 'top 50%', scrub: 0.7 },
              },
            );
            // The stop lights up when the coloured line reaches its icon.
            ScrollTrigger.create({
              trigger: item,
              start: 'center 65%',
              onEnter: () => item.classList.add('is-lit'),
              onLeaveBack: () => item.classList.remove('is-lit'),
            });
          }
          return () => items.forEach((item) => item.classList.remove('is-lit'));
        });
        this.revert = () => mm.revert();
      });
    });
  }

  ngOnDestroy() {
    this.revert?.();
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
      tags: ['Angular', 'Banking apps', 'Internal portals'],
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
      tags: ['Angular', 'React', 'Node.js', 'UI/UX'],
    },
    {
      date: '2018 - 2022',
      title: 'Computer and Information Science Graduate',
      company: 'Ain Shams University',
      description:
        "Earned my Bachelor's degree with a focus on Computer Science. Built a strong foundation in algorithms, data structures, and software engineering principles.",
      certificateLink: 'https://drive.google.com/file/d/1Q9mgBDCMZjTKROsl9-8hAwb9tm7fj1Bd/view',
      iconType: 'graduated',
      tags: ['Algorithms', 'Data structures', 'Software engineering'],
    },
  ];
}
