import { Component, signal, OnInit, OnDestroy, NgZone, inject, viewChild, ElementRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService, ColorTheme } from '../../core/services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav
      class="fixed top-0 left-0 w-full z-50 transition-all duration-500"
      [class.py-4]="!isScrolled()"
      [class.py-2]="isScrolled()"
      [class.bg-bg-main/80]="isScrolled()"
      [class.backdrop-blur-lg]="isScrolled()"
      [class.border-b]="isScrolled()"
      [class.border-border-main]="isScrolled()"
    >
      <div class="container mx-auto px-6 flex items-center justify-between">
        <!-- Logo -->
        <a href="#" aria-label="YE. Youssef Ezzat, back to top" class="text-2xl font-display font-bold group rounded-md">
          <div class="flex items-center font-bold text-2xl">
            <span class="animate-y text-primary-600 relative z-10">Y</span>
            <span class="animate-e text-gray-900 dark:text-white ml-[-2px] e-lean ps-1">E</span>
            <span class="animate-dot text-primary-600 ml-1">.</span>
          </div>
        </a>

        <!-- Desktop Menu -->
        <div class="hidden md:flex items-center space-x-10">
          @for (link of navLinks; track link.name) {
            <a
              [href]="link.path"
              class="nav-link"
              [class.nav-link--active]="activeSection() === link.id"
            >
              <span class="nav-link__text">{{ link.name }}</span>
              <span class="nav-link__bar"></span>
            </a>
          }
        </div>

        <!-- Actions -->
        <div class="flex items-center space-x-4">
          <!-- Color Themes -->
          <div class="hidden sm:flex items-center bg-bg-card border border-border-main rounded-full p-1 space-x-1" role="group" aria-label="Accent color">
            @for (color of colors; track color.id) {
              <button
                type="button"
                (click)="themeService.setColorTheme(color.id)"
                [attr.aria-label]="color.name + ' accent'"
                [attr.aria-pressed]="themeService.colorTheme() === color.id"
                [class]="'w-6 h-6 rounded-full transition-transform hover:scale-110 ' + color.bg"
                [class.ring-2]="themeService.colorTheme() === color.id"
                [class.ring-primary-600]="themeService.colorTheme() === color.id"
                [title]="color.name"
              ></button>
            }
          </div>

          <!-- Dark Mode Toggle -->
          <button
            type="button"
            (click)="themeService.toggleTheme()"
            [attr.aria-label]="themeService.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
            class="p-2 rounded-full hover:bg-bg-card border border-border-main transition-colors"
          >
            @if (themeService.theme() === 'dark') {
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                   fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" /><path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" /><path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
              </svg>
            } @else {
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                   fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            }
          </button>

          <!-- Mobile Menu Toggle -->
          <button
            type="button"
            class="md:hidden p-2 rounded-full"
            aria-label="Open menu"
            aria-controls="mobile-menu"
            [attr.aria-expanded]="isMenuOpen()"
            (click)="isMenuOpen.set(!isMenuOpen())"
          >
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </nav>

    <!-- Mobile Menu Overlay -->
    @if (isMenuOpen()) {
      <!-- Backdrop -->
      <div
        class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden fade-in-overlay"
        (click)="isMenuOpen.set(false)"
      ></div>

      <!-- Right Side Drawer -->
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        (keydown.escape)="isMenuOpen.set(false)"
        class="fixed inset-y-0 right-0 w-64 sm:w-72 bg-bg-main/95 backdrop-blur-xl border-l border-white/10 dark:border-white/5 shadow-2xl z-[70] md:hidden flex flex-col slide-in-right"
      >
        <!-- Drawer Header -->
        <div class="flex items-center justify-between p-6 border-b border-gray-200/50 dark:border-white/10 mt-2">
          <span class="font-bold text-sm tracking-[0.2em] uppercase text-text-main">
               MENU
          </span>
          <button
            #menuClose
            type="button"
            aria-label="Close menu"
            (click)="isMenuOpen.set(false)"
            class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-muted hover:text-primary-600 transition-colors"
          >
            <svg aria-hidden="true" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <!-- Drawer Links -->
        <div class="flex flex-col p-6 space-y-6 flex-grow overflow-y-auto">
          @for (link of navLinks; track link.name) {
            <a
              [href]="link.path"
              (click)="isMenuOpen.set(false)"
              class="mobile-nav-link text-text-main"
              [class.mobile-nav-link--active]="activeSection() === link.id"
            >
              <span class="mobile-nav-link__bar"></span>
              {{ link.name }}
            </a>
          }
        </div>

        <!-- Drawer Footer -->
        <div class="p-6 border-t border-gray-200/50 dark:border-white/10">
          <div class="flex items-center justify-center gap-2 mb-4" role="group" aria-label="Accent color">
            @for (color of colors; track color.id) {
              <button
                type="button"
                (click)="themeService.setColorTheme(color.id)"
                [attr.aria-label]="color.name + ' accent'"
                [attr.aria-pressed]="themeService.colorTheme() === color.id"
                [class]="'w-7 h-7 rounded-full ' + color.bg"
                [class.ring-2]="themeService.colorTheme() === color.id"
                [class.ring-offset-2]="themeService.colorTheme() === color.id"
                [class.ring-primary-600]="themeService.colorTheme() === color.id"
              ></button>
            }
          </div>
          <p class="text-xs text-text-muted text-center tracking-widest uppercase">
            Youssef Ezzat
          </p>
        </div>
      </div>
    }
  `,
  styles: [],
})
export class NavbarComponent implements OnInit, OnDestroy {
  isScrolled   = signal(false);
  isMenuOpen   = signal(false);
  activeSection = signal<string>('home');

  navLinks = [
    { name: 'Home',       path: '#',           id: 'home' },
    { name: 'About',      path: '#about',      id: 'about' },
    { name: 'Skills',     path: '#skills',     id: 'skills' },
    { name: 'Projects',   path: '#projects',   id: 'projects' },
    { name: 'Experience', path: '#experience', id: 'experience' },
    { name: 'Contact',    path: '#contact',    id: 'contact' },
  ];

  colors: { id: ColorTheme; name: string; bg: string }[] = [
    { id: 'blue',   name: 'Blue',   bg: 'bg-blue-500' },
    { id: 'purple', name: 'Purple', bg: 'bg-purple-500' },
    { id: 'green',  name: 'Green',  bg: 'bg-green-500' },
  ];

  private removeSectionWatch?: () => void;

  private ngZone = inject(NgZone);
  private menuClose = viewChild<ElementRef<HTMLButtonElement>>('menuClose');

  constructor(public themeService: ThemeService) {
    // Move focus into the drawer when it opens.
    effect(() => {
      if (this.isMenuOpen()) setTimeout(() => this.menuClose()?.nativeElement.focus());
    });
  }

  ngOnInit() {
    if (typeof window !== 'undefined') {
      this.ngZone.runOutsideAngular(() => {
        window.addEventListener(
          'scroll',
          () => {
            const scrolled = window.scrollY > 50;
            if (scrolled !== this.isScrolled()) this.isScrolled.set(scrolled);
          },
          { passive: true },
        );
      });
      // Give the DOM time to render all sections
      setTimeout(() => this.watchSections(), 400);
    }
  }

  /**
   * The current section is the last one whose top has passed a line 40% down the
   * screen. Unlike an intersection ratio this works for sections taller than the
   * screen (the pinned Projects scenes), and at the very bottom it picks the last one.
   */
  private watchSections() {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let current = this.navLinks[0].id;
      for (const link of this.navLinks) {
        const el = document.getElementById(link.id);
        if (el && el.getBoundingClientRect().top <= line) current = link.id;
      }
      if (atBottom) current = this.navLinks[this.navLinks.length - 1].id;
      if (current !== this.activeSection()) this.ngZone.run(() => this.activeSection.set(current));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    this.ngZone.runOutsideAngular(() => window.addEventListener('scroll', schedule, { passive: true }));
    this.removeSectionWatch = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
    };
    update();
  }

  ngOnDestroy() {
    this.removeSectionWatch?.();
  }
}
