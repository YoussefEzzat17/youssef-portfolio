import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="py-12 border-t border-border-main">
      <div class="container mx-auto px-6">
        <div class="flex flex-col md:flex-row md:justify-between items-center gap-8">
          <div class="text-center md:text-left">
            <p class="text-xl font-display font-bold">
              © {{ currentYear }}
              <!-- Youssef -->
              <span class="animate-name"> <span class="text-primary-600">Y</span>oussef </span>
              <!-- Ezzat -->
              <span class="text-primary-600 animate-ezzat"> Ezzat </span>.
              <span class="max-md:block max-md:text-center">All rights reserved.</span>
            </p>
            <p class="mt-2 text-sm text-text-muted">Frontend Developer · Cairo, Egypt · Open to freelance and full-time roles</p>
          </div>
          <nav aria-label="Footer" class="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium">
            <a class="text-text-muted hover:text-primary-500 transition-colors" href="/work/angular-lab">Angular Lab case study</a>
            <a class="text-text-muted hover:text-primary-500 transition-colors" href="https://github.com/YoussefEzzat17" target="_blank" rel="noopener">GitHub</a>
            <a class="text-text-muted hover:text-primary-500 transition-colors" href="https://www.linkedin.com/in/youssef-ezzat17" target="_blank" rel="noopener">LinkedIn</a>
            <a class="text-text-muted hover:text-primary-500 transition-colors" href="mailto:ezzatyoussef79@gmail.com">Email</a>
            <a class="text-text-muted hover:text-primary-500 transition-colors" href="Youssef-Ezzat.pdf" download>Download CV</a>
          </nav>
        </div>
        <p class="mt-8 text-center text-xs text-text-muted">Built with Angular, Tailwind, GSAP and Spline</p>
      </div>
    </footer>
  `,
  styles: [],
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
