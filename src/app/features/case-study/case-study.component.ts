import { Component } from '@angular/core';

interface Challenge {
  problem: string;
  decision: string;
  result: string;
}

interface Figure {
  value: string;
  label: string;
}

/**
 * Case study for Angular Lab: the problem, the decisions behind it and the result. It is a
 * plain, readable page (no pinned scenes), so it works the same on every screen and in print.
 * Every number here comes from the Angular Lab repository (README, PRODUCT.md, the code).
 */
@Component({
  selector: 'app-case-study',
  standalone: true,
  template: `
    <main id="main" tabindex="-1" class="case relative z-10 outline-none">
      <header class="case__bar">
        <a href="/" class="case__back">&larr; Back to the portfolio</a>
        <a href="https://angular-lab-omega.vercel.app/" target="_blank" rel="noopener" class="case__cta">Open the live app</a>
      </header>

      <section class="case__hero container mx-auto px-6">
        <p class="case__eyebrow">Case study</p>
        <h1 class="font-display font-bold text-text-main">Angular Lab</h1>
        <p class="case__lede text-text-muted">
          A complete way to learn Angular: 34 interactive lessons, an in-browser code editor and a certified final
          exam, in English and Arabic. I designed, built and shipped it alone, from the lessons to the server.
        </p>
        <dl class="case__facts">
          <div><dt>Role</dt><dd>Product, design, front end, back end</dd></div>
          <div><dt>Stack</dt><dd>Angular 22, TypeScript, Tailwind, Spring Boot, PostgreSQL</dd></div>
          <div><dt>Languages</dt><dd>English and Arabic (right-to-left)</dd></div>
        </dl>
        <img class="case__shot" src="img/case/home-dark.webp" width="1200" height="750" alt="The Angular Lab home page in dark mode" fetchpriority="high" />
      </section>

      <section class="case__figures container mx-auto px-6" aria-label="The project in numbers">
        @for (figure of figures; track figure.label) {
          <div>
            <strong class="font-display">{{ figure.value }}</strong>
            <span>{{ figure.label }}</span>
          </div>
        }
      </section>

      <section class="case__block container mx-auto px-6">
        <h2 class="font-display font-bold text-text-main">The problem</h2>
        <div class="case__prose text-text-muted">
          <p>
            Angular is a big framework, and most people who start it learn alone. The official docs describe every
            piece but do not teach in order. Video courses show a path but you cannot poke at anything. And for
            Arabic speakers the gap is wider: there is almost no organised Angular material in Arabic, and the
            little there is rarely has good visuals, quizzes or a place to write code.
          </p>
          <p>
            So a learner is left with scattered tutorials, often out of date, and no way to know whether they have
            really understood something. I wanted one place where every concept is explained <em>why</em> first,
            then shown working, then tried by the learner, then checked.
          </p>
        </div>
      </section>

      <section class="case__block container mx-auto px-6">
        <h2 class="font-display font-bold text-text-main">The answer: learn, build, prove</h2>
        <div class="case__trio">
          <article>
            <h3 class="font-display">Learn</h3>
            <p class="text-text-muted">
              34 lessons in seven groups. Each one has short sections, animated diagrams, predict-the-output and
              ordering exercises, live visualisers (change detection, dependency injection, RxJS marbles), a glossary
              of hard words and a final quiz.
            </p>
          </article>
          <article>
            <h3 class="font-display">Build</h3>
            <p class="text-text-muted">
              A Monaco editor with a live preview. Every lesson adds one feature to the learner's own Task Board, with
              checks, hints and a solution. The project is saved in their account, so they write real code, not
              multiple choice.
            </p>
          </article>
          <article>
            <h3 class="font-display">Prove</h3>
            <p class="text-text-muted">
              A timed 50-question exam graded on the server, then a PDF certificate with a QR code and a public page
              anyone can use to verify it. A learner leaves with something they can show.
            </p>
          </article>
        </div>
        <div class="case__pair">
          <img src="img/case/dashboard.webp" width="1200" height="750" loading="lazy" alt="The dashboard: streak, level, progress ring and recent activity" />
          <img src="img/case/quiz.webp" width="1200" height="750" loading="lazy" alt="A final quiz question with shuffled choices" />
        </div>
      </section>

      <section class="case__block container mx-auto px-6">
        <h2 class="font-display font-bold text-text-main">Challenges and decisions</h2>
        <p class="case__intro text-text-muted">The hard parts, what I chose, and what it gave the learner.</p>
        <div class="case__challenges">
          @for (item of challenges; track item.problem) {
            <article>
              <h3 class="font-display">{{ item.problem }}</h3>
              <p><span>Decision</span>{{ item.decision }}</p>
              <p><span>Result</span>{{ item.result }}</p>
            </article>
          }
        </div>
      </section>

      <section class="case__block container mx-auto px-6">
        <h2 class="font-display font-bold text-text-main">An exam you can trust</h2>
        <div class="case__prose text-text-muted">
          <p>
            A certificate means nothing if the exam can be gamed, so the exam is built like a small product of its
            own. The clock, the grading and the certificate all live on the server, and the correct answers never
            reach the browser. Every answer is saved the moment it is chosen, so a refresh or a lost connection loses
            nothing.
          </p>
          <p>
            Questions come from a private bank of 680, in English and Arabic, drawn at random with a fixed mix of
            medium, hard and very hard. Every question that shows code was run against the real Angular 22 before it
            was added, and older APIs appear only as wrong choices, so the exam never teaches an outdated habit.
          </p>
        </div>
        <div class="case__pair">
          <img src="img/case/exam.webp" width="1200" height="762" loading="lazy" alt="The final exam start page with the rules" />
          <img src="img/case/certificate.webp" width="1200" height="795" loading="lazy" alt="A certificate with the learner's name, score, date and a QR code" />
        </div>
      </section>

      <section class="case__block container mx-auto px-6">
        <h2 class="font-display font-bold text-text-main">Arabic as a first-class language</h2>
        <div class="case__prose text-text-muted">
          <p>
            Arabic was the reason to start, so it is not a translation layered on top. The whole interface, all 34
            lessons, the quizzes and the exam exist in Arabic with a real right-to-left layout, built with logical CSS
            properties so one stylesheet serves both directions. Automated tests check that Arabic screens contain no
            untranslated English and no mixed text direction. Every public page has an Arabic twin under
            <code>/ar</code> with <code>hreflang</code> links, so search engines send each reader to their language.
          </p>
        </div>
      </section>

      <section class="case__block container mx-auto px-6">
        <h2 class="font-display font-bold text-text-main">How it is built</h2>
        <div class="case__stack">
          <div><strong>Web</strong><span>Angular 22: standalone components, signals, zoneless change detection, prerendered to static HTML. Hosted on Vercel.</span></div>
          <div><strong>API</strong><span>Spring Boot on Java 25: accounts, progress sync, the code workspace, analytics, the exam and the certificate PDF. Hosted on Render in Docker.</span></div>
          <div><strong>Data</strong><span>PostgreSQL 18 on Neon, with Flyway migrations. The question bank lives in a separate private repository and is loaded by a script.</span></div>
          <div><strong>Quality</strong><span>145 front-end test files, server tests, end-to-end checks for the exam and a Lighthouse budget in CI.</span></div>
        </div>
        <img class="case__shot" src="img/case/lazy-loading.webp" width="1200" height="750" loading="lazy" alt="A lesson page about lazy loading, with a diagram and a live example" />
      </section>

      <section class="case__block container mx-auto px-6">
        <h2 class="font-display font-bold text-text-main">What it shows</h2>
        <ul class="case__list text-text-muted">
          <li>I can take a product from an idea to production on my own: research, design, front end, API, database and deployment.</li>
          <li>I treat security, accessibility and privacy as part of the work, not a last step.</li>
          <li>I care about people who are usually left out, here Arabic speakers who learn alone.</li>
        </ul>
      </section>

      <section class="case__end container mx-auto px-6">
        <h2 class="font-display font-bold text-text-main">See it working</h2>
        <div class="case__actions">
          <a class="case__cta" href="https://angular-lab-omega.vercel.app/" target="_blank" rel="noopener">Open Angular Lab</a>
          <a class="case__ghost" href="https://github.com/YoussefEzzat17/angular-lab" target="_blank" rel="noopener">Read the code</a>
          <a class="case__ghost" href="/">Back to the portfolio</a>
        </div>
      </section>
    </main>
  `,
  styles: `
    .case {
      min-height: 100svh;
      padding-bottom: 6rem;
    }
    .case__bar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.9rem clamp(1rem, 4vw, 3rem);
      background: color-mix(in srgb, var(--bg-main) 82%, transparent);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border-main);
    }
    .case__back {
      color: var(--text-muted);
      font-weight: 500;
      transition: color 0.2s;
    }
    .case__back:hover {
      color: var(--text-main);
    }
    .case__cta,
    .case__ghost {
      display: inline-flex;
      align-items: center;
      padding: 0.65rem 1.25rem;
      border-radius: 999px;
      font-weight: 600;
      font-size: 0.9375rem;
      transition: background 0.2s, border-color 0.2s;
    }
    .case__cta {
      background: var(--primary-600);
      color: #fff;
    }
    .case__cta:hover {
      background: var(--primary-700);
    }
    .case__ghost {
      border: 1px solid var(--border-main);
      color: var(--text-main);
    }
    .case__ghost:hover {
      border-color: var(--primary-500);
    }
    .case__hero {
      padding-top: clamp(3rem, 8vw, 6rem);
      max-width: 60rem;
    }
    .case__eyebrow {
      margin: 0 0 0.75rem;
      font-size: 0.8125rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--primary-500);
    }
    .case__hero h1 {
      margin: 0 0 1.25rem;
      font-size: clamp(2.75rem, 8vw, 5.5rem);
      line-height: 1;
      letter-spacing: -0.04em;
    }
    .case__lede {
      max-width: 42rem;
      margin: 0 0 2rem;
      font-size: clamp(1.0625rem, 2vw, 1.3125rem);
      line-height: 1.6;
    }
    .case__facts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
      gap: 1rem 2rem;
      margin: 0 0 2.5rem;
    }
    .case__facts dt {
      font-size: 0.75rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .case__facts dd {
      margin: 0.25rem 0 0;
      color: var(--text-main);
      font-weight: 500;
    }
    .case__shot,
    .case__pair img {
      display: block;
      width: 100%;
      height: auto;
      border-radius: 1rem;
      border: 1px solid var(--border-main);
      box-shadow: 0 24px 60px -30px rgb(0 0 0 / 0.5);
    }
    .case__figures {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
      gap: 1.5rem;
      max-width: 60rem;
      margin-top: clamp(3rem, 6vw, 5rem);
      padding-top: 2rem;
      padding-bottom: 2rem;
      border-top: 1px solid var(--border-main);
      border-bottom: 1px solid var(--border-main);
    }
    .case__figures strong {
      display: block;
      font-size: clamp(2rem, 4vw, 2.75rem);
      line-height: 1.1;
      color: var(--text-main);
    }
    .case__figures span {
      font-size: 0.875rem;
      color: var(--text-muted);
    }
    .case__block {
      max-width: 60rem;
      margin-top: clamp(3.5rem, 7vw, 6rem);
    }
    .case__block h2,
    .case__end h2 {
      margin: 0 0 1.25rem;
      font-size: clamp(1.75rem, 4vw, 2.75rem);
      line-height: 1.1;
      letter-spacing: -0.03em;
    }
    .case__prose p,
    .case__intro {
      max-width: 44rem;
      margin: 0 0 1rem;
      font-size: 1.0625rem;
      line-height: 1.75;
    }
    .case__prose code {
      padding: 0.1rem 0.35rem;
      border-radius: 0.3rem;
      background: color-mix(in srgb, var(--primary-500) 14%, transparent);
      font-size: 0.9em;
    }
    .case__trio {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .case__trio article,
    .case__challenges article,
    .case__stack div {
      padding: 1.25rem 1.4rem;
      border-radius: 1rem;
      border: 1px solid var(--border-main);
      background: color-mix(in srgb, var(--bg-card) 60%, transparent);
    }
    .case__trio h3,
    .case__challenges h3 {
      margin: 0 0 0.5rem;
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-main);
    }
    .case__trio p {
      margin: 0;
      line-height: 1.65;
    }
    .case__pair {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
      gap: 1rem;
    }
    .case__challenges {
      display: grid;
      gap: 1rem;
    }
    .case__challenges p {
      display: grid;
      grid-template-columns: 5.5rem minmax(0, 1fr);
      gap: 0.75rem;
      margin: 0.6rem 0 0;
      line-height: 1.65;
      color: var(--text-muted);
    }
    .case__challenges p span {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--primary-500);
      padding-top: 0.2rem;
    }
    .case__stack {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .case__stack strong {
      display: block;
      margin-bottom: 0.35rem;
      color: var(--text-main);
    }
    .case__stack span {
      color: var(--text-muted);
      line-height: 1.6;
      font-size: 0.9375rem;
    }
    .case__list {
      display: grid;
      gap: 0.75rem;
      padding-left: 1.25rem;
      max-width: 44rem;
      line-height: 1.7;
      font-size: 1.0625rem;
    }
    .case__end {
      max-width: 60rem;
      margin-top: clamp(4rem, 8vw, 7rem);
    }
    .case__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    @media (max-width: 520px) {
      .case__challenges p {
        grid-template-columns: minmax(0, 1fr);
        gap: 0.1rem;
      }
    }
  `,
})
export class CaseStudyComponent {
  readonly figures: Figure[] = [
    { value: '34', label: 'interactive lessons in 7 groups' },
    { value: '680', label: 'exam questions, English and Arabic' },
    { value: '2', label: 'languages, one right-to-left' },
    { value: '300+', label: 'commits, built alone' },
  ];

  readonly challenges: Challenge[] = [
    {
      problem: 'There was no organised Angular course in Arabic',
      decision:
        'Build Arabic in from day one: every lesson, quiz and exam question exists in both languages, with a true right-to-left layout and Arabic twins of every public page.',
      result:
        'An Arabic speaker can go from zero to a certificate without leaving their language, and search engines show them the Arabic page.',
    },
    {
      problem: 'Reading about Angular does not make anyone understand it',
      decision:
        'Make every concept a live example: animated diagrams, predict-the-output exercises and visualisers for the hard parts (change detection, dependency injection, RxJS streams).',
      result: 'Learners change real Angular and see what happens, so the idea sticks instead of being memorised.',
    },
    {
      problem: 'Quizzes alone cannot show someone can write code',
      decision:
        'Add a Monaco editor with live preview. Each lesson adds one feature to the same Task Board project, with checks, a hint and a solution, saved in the learner’s account.',
      result: 'The lessons add up to a working app the learner built, which is proof of skill, not a score.',
    },
    {
      problem: 'A certificate has to be trustworthy',
      decision:
        'Grade on the server, keep correct answers out of the browser, save every answer instantly, and issue a PDF with a verification id, a QR code and a public page.',
      result: 'Anyone, such as a recruiter, can check a certificate in seconds, and it cannot be gamed from the browser.',
    },
    {
      problem: 'Learners use it on and off, on phones and across devices',
      decision:
        'Keep guest progress on the device, merge it into the account at sign-in (forward only, so nothing is lost), sync streaks and review across devices, and forgive one missed day a week.',
      result: 'Progress follows the learner everywhere, and one busy day does not erase a streak.',
    },
    {
      problem: 'The course had to stay correct as Angular changes',
      decision:
        'Teach only current Angular (standalone, signals, new control flow, zoneless), test every code question against the real framework, and show old APIs only as wrong answers.',
      result: 'Nothing in the course teaches a habit the framework has moved past.',
    },
    {
      problem: 'Analytics must not cost the learner their privacy',
      decision:
        'Count visits and learning events only, store the name of a referrer and never its address, and publish exactly what is collected on a privacy page.',
      result: 'The owner dashboard shows what helps people learn, with nothing personal collected.',
    },
  ];
}
