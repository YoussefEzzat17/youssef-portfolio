import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, viewChild, viewChildren } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';

interface Skill {
  name: string;
  icon: string;
  /** The icon is black: it is inverted on the dark theme, where it would vanish. */
  mono?: boolean;
}

interface Ring {
  label: string;
  skills: Skill[];
  /** Which way the ring turns as the page scrolls. */
  direction: 1 | -1;
}

/**
 * Three rings of technologies, one per kind. On scroll the section pins and the rings
 * turn (the middle one the other way), each icon swinging round the front and fading
 * as it goes behind. Positions are computed in JS (a flat ellipse with scale and
 * opacity by depth) rather than CSS 3D, so every icon always faces the viewer. With
 * reduced motion there are no rings: the same list simply wraps.
 */
@Component({
  selector: 'app-skills',
  standalone: true,
  template: `
    <section id="skills" class="skills bg-bg-card/50 relative">
      <div #stage class="skills__stage">
        <div class="container mx-auto px-6 relative z-10">
          <div class="text-center">
            <h2 class="skills__title font-display font-bold text-text-main">
              My Skills <span class="text-primary-600 dark:text-primary-400">&amp; Technologies</span>
            </h2>
            <p class="skills__lede text-text-muted">
              Explore the technologies and tools I use to build scalable, modern, and high-performance
              web applications.
            </p>
          </div>
        </div>

        <div class="container mx-auto px-6">
          @for (ring of rings; track ring.label) {
            <div class="orbit">
              <h3 class="orbit__label text-text-muted">{{ ring.label }}</h3>
              <ul #track class="orbit__track" [class.is-orbit]="ring3d" [attr.aria-label]="ring.label">
                @for (skill of ring.skills; track skill.name) {
                  <li #item class="orbit__item">
                    <img [src]="skill.icon" [class.is-mono]="skill.mono" alt="" width="56" height="56" loading="lazy" decoding="async" />
                    <span class="orbit__name">{{ skill.name }}</span>
                  </li>
                }
              </ul>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .skills {
      overflow: hidden;
    }

    .skills__stage {
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: 100svh;
      padding-top: 6rem;
      padding-bottom: 2rem;
    }

    .skills__title {
      margin-bottom: 0.75rem;
      font-size: clamp(2.25rem, 5vw, 4.25rem);
      line-height: 1.05;
      letter-spacing: -0.03em;
    }

    .skills__lede {
      max-width: 40rem;
      margin: 0 auto clamp(0.75rem, 2.5vh, 2rem);
      font-size: clamp(0.9375rem, 1.3vw, 1.1875rem);
      line-height: 1.55;
    }

    .orbit__label {
      margin: 0 0 0.25rem;
      font-size: 0.875rem;
      font-weight: 600;
    }

    /* Without the ring (reduced motion): a plain wrapping list. */
    .orbit__track {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1rem;
      margin: 0 0 1.5rem;
      padding: 0;
      list-style: none;
    }

    .orbit__item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.4rem;
      width: 5.5rem;
      text-align: center;
    }

    .orbit__item img {
      width: 3.25rem;
      height: 3.25rem;
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }

    :host-context(html.dark) .orbit__item img.is-mono {
      filter: invert(1);
    }

    .orbit__item:hover img {
      transform: scale(1.18);
    }

    /* Kept in the page for screen readers; clipped away until the icon is at the front. */
    .orbit__name.is-quiet {
      opacity: 0;
      clip-path: inset(50%);
    }

    .orbit__name {
      transition: opacity 0.25s ease;
      font-size: 0.8125rem;
      font-weight: 500;
      line-height: 1.2;
      color: var(--text-muted);
    }

    /* The ring: items are stacked in one spot and placed by script. */
    .orbit {
      --row: clamp(7rem, calc((100svh - 18rem) / 3), 9.5rem);
    }

    .orbit__track.is-orbit {
      position: relative;
      display: block;
      height: var(--row);
      margin: 0;
    }

    .orbit__track.is-orbit .orbit__item {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 6.5rem;
      margin: -2.5rem 0 0 -3.25rem;
      will-change: transform, opacity;
    }

    @media (min-width: 1024px) {
      .orbit__item img {
        width: 4rem;
        height: 4rem;
      }

      .orbit__name {
        font-size: 0.9375rem;
      }
    }

    @media (max-width: 639px) {
      .skills__stage {
        padding-top: 5rem;
      }

      .orbit__track.is-orbit .orbit__item {
        width: 4.75rem;
        margin: -2.25rem 0 0 -2.375rem;
      }

      .orbit__item img {
        width: 2.75rem;
        height: 2.75rem;
      }

      .orbit__name {
        font-size: 0.75rem;
      }
    }
  `,
})
export class SkillsComponent implements AfterViewInit, OnDestroy {
  private ngZone = inject(NgZone);
  private motion = inject(MotionService);
  private stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private tracks = viewChildren<ElementRef<HTMLElement>>('track');
  private items = viewChildren<ElementRef<HTMLElement>>('item');

  readonly ring3d = typeof window !== 'undefined' && !this.motion.prefersReducedMotion;
  private revert?: () => void;

  row1: Skill[] = [
    {
      name: 'Angular',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/angular/angular-original.svg',
    },
    {
      name: 'React',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/react/react-original.svg',
    },
    {
      name: 'Next.js',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/nextjs/nextjs-original.svg',
    },
    {
      name: 'JavaScript',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/javascript/javascript-original.svg',
    },
    {
      name: 'TypeScript',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/typescript/typescript-original.svg',
    },
    {
      name: 'HTML5',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/html5/html5-original.svg',
    },
    {
      name: 'CSS3',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/css3/css3-original.svg',
    },
    {
      name: 'Tailwind',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/tailwindcss/tailwindcss-original.svg',
    },
    {
      name: 'Bootstrap',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/bootstrap/bootstrap-original.svg',
    },
    {
      name: 'Sass',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/sass/sass-original.svg',
    },
  ];

  row2: Skill[] = [
    {
      name: 'Node.js',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/nodejs/nodejs-original.svg',
    },
    {
      name: 'Express',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/express/express-original.svg',
      mono: true,
    },
    {
      name: 'Java',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/java/java-original.svg',
    },
    {
      name: 'Spring Boot',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/spring/spring-original.svg',
    },
    {
      name: 'Vite',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/vite/vite-original.svg',
    },
    {
      name: 'Axios',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/axios/axios-plain.svg',
    },
    {
      name: 'Redux',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/redux/redux-original.svg',
    },
    {
      name: 'Git',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/git/git-original.svg',
    },
    {
      name: 'GitHub',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/github/github-original.svg',
      mono: true,
    },
    {
      name: 'Figma',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/figma/figma-original.svg',
    },
    {
      name: 'NPM',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/npm/npm-original-wordmark.svg',
    },
  ];

  row3: Skill[] = [
    {
      name: 'MongoDB',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/mongodb/mongodb-original.svg',
    },
    {
      name: 'PostgreSQL',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/postgresql/postgresql-original.svg',
    },
    {
      name: 'MySQL',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/mysql/mysql-original.svg',
    },
    {
      name: 'Webpack',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/webpack/webpack-original.svg',
    },
    {
      name: 'Jest',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/jest/jest-plain.svg',
    },
    {
      name: 'Framer Motion',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/framermotion/framermotion-original.svg',
      mono: true,
    },
    {
      name: 'Postman',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/postman/postman-original.svg',
    },
    {
      name: 'Jira',
      icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/jira/jira-original.svg',
    },
  ];

  readonly rings: Ring[] = [
    { label: 'Frontend', skills: this.row1, direction: 1 },
    { label: 'Backend and tools', skills: this.row2, direction: -1 },
    { label: 'Data, testing and process', skills: this.row3, direction: 1 },
  ];

  ngAfterViewInit() {
    if (!this.ring3d) return;
    this.ngZone.runOutsideAngular(() => {
      // Place the rings at once, so there is no jump when the motion stack arrives.
      const draw = this.drawer();
      draw(0);
      window.addEventListener('resize', this.onResize, { passive: true });
      this.motion.whenReady().then((kit) => {
        if (!kit) return;
        const { gsap, ScrollTrigger } = kit;
        const state = { turn: 0, drift: 0 };
        const render = () => draw(state.turn * Math.PI * 4 + state.drift);
        this.redraw = render;

        // The rings turn by themselves (about 28 s a turn) while on screen; scrolling adds two
        // quick turns across the pinned stretch, so they sweep round as the section is read.
        const tick = (_time: number, delta: number) => {
          state.drift += delta * 0.00022;
          render();
        };
        const mm = gsap.matchMedia(this.stage().nativeElement);
        mm.add('(min-width: 0px)', () => {
          ScrollTrigger.create({
            trigger: this.stage().nativeElement,
            start: 'top bottom',
            end: 'bottom top',
            onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
          });
          gsap.timeline({
            scrollTrigger: {
              trigger: this.stage().nativeElement,
              start: 'top top',
              end: '+=250%',
              scrub: 0.6,
              pin: true,
              invalidateOnRefresh: true,
            },
          }).fromTo(state, { turn: 0 }, { turn: 1, ease: 'none', onUpdate: render });
          return () => gsap.ticker.remove(tick);
        });
        this.revert = () => mm.revert();
      });
    });
  }

  ngOnDestroy() {
    window.removeEventListener('resize', this.onResize);
    this.revert?.();
  }

  private redraw?: () => void;
  private onResize = () => this.redraw?.();

  /**
   * Returns a function that places every icon for a given rotation (radians). The rings
   * share one rule: item i sits at angle i/n of a turn plus the rotation (times the
   * ring's direction); x follows the sine, depth the cosine, which sets scale, opacity,
   * stacking and a small vertical swing so the ring reads as tilted away from the viewer.
   */
  private drawer() {
    const tracks = this.tracks().map((t) => t.nativeElement);
    const items = this.items().map((i) => i.nativeElement);
    const groups = this.rings.map((ring, r) => {
      const start = this.rings.slice(0, r).reduce((sum, other) => sum + other.skills.length, 0);
      return { ring, track: tracks[r], items: items.slice(start, start + ring.skills.length) };
    });
    return (rotation: number) => {
      for (const { ring, track, items: list } of groups) {
        const itemWidth = list[0].offsetWidth || 104;
        const rx = Math.min(track.clientWidth / 2 - itemWidth / 2, 30 * 16);
        const ry = Math.min(rx * 0.1, 30);
        const n = list.length;
        list.forEach((el, i) => {
          const angle = (i / n) * Math.PI * 2 + rotation * ring.direction;
          const depth = (Math.cos(angle) + 1) / 2;
          const scale = 0.7 + 0.3 * depth;
          el.style.transform = `translate3d(${(Math.sin(angle) * rx).toFixed(1)}px, ${(Math.cos(angle) * ry).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          el.style.opacity = (0.15 + 0.85 * depth ** 1.6).toFixed(3);
          el.style.zIndex = String(Math.round(depth * 100));
          // Names only on the icons at the front, and there at full strength (faded text fails contrast).
          (el.lastElementChild as HTMLElement).classList.toggle('is-quiet', depth < 0.9);
        });
      }
    };
  }
}
