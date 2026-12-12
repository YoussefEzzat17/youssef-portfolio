import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, computed, ElementRef, HostListener, inject, NgZone, OnDestroy, signal, viewChild } from '@angular/core';

import { Project } from '../../core/models/project.model';
import { ThemeService } from '../../core/services/theme.service';
import { MotionService } from '../../core/services/motion.service';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, RevealDirective, ButtonComponent],
  template: `
    <section
      id="projects"
      class="relative transition-colors duration-700 font-sans"
      [ngClass]="showcase() ? '' : 'py-12 md:py-24 overflow-hidden flex flex-col items-center justify-center'"
    >
      @if (showcase()) {
        <!-- A pinned index of projects; scrolling moves the arrow and swaps the preview -->
        <div #stage class="showcase">
          <div class="showcase__inner container mx-auto px-6">
            <h2 class="showcase__title font-display font-bold text-text-main">Featured Work</h2>

            <div class="showcase__grid">
              <ol class="showcase__list" aria-label="Featured projects">
                @for (project of showcaseProjects; track project.id; let i = $index) {
                  <li class="showcase__item" [class.is-active]="i === showcaseIndex()">
                    <button
                      type="button"
                      class="showcase__name font-display"
                      [attr.aria-current]="i === showcaseIndex() ? 'true' : null"
                      (click)="goToShowcase(i)"
                    >
                      <svg class="showcase__arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                      </svg>
                      {{ project.title }}
                    </button>

                    <div class="showcase__info" [attr.inert]="i === showcaseIndex() ? null : ''">
                      <div class="showcase__info-inner">
                        <p class="showcase__desc">{{ project.description }}</p>
                        <ul class="showcase__tags">
                          <li class="showcase__tag showcase__tag--cat">{{ project.category }}</li>
                          @for (tag of project.tags.slice(0, 3); track tag) {
                            <li class="showcase__tag">{{ tag }}</li>
                          }
                        </ul>
                        <div class="showcase__actions">
                          <app-button variant="primary" size="sm" (click)="openLink(project.demo)">{{ project.demoLabel }}</app-button>
                          <app-button variant="outline" size="sm" (click)="openLink(project.github)">{{ project.sourceLabel }}</app-button>
                          <app-button variant="ghost" size="sm" (click)="openProjectDetails(project)">Details</app-button>
                        </div>
                      </div>
                    </div>
                  </li>
                }
              </ol>

              <div class="showcase__preview" aria-hidden="true">
                <div class="browser">
                  <div class="browser__bar">
                    <i></i><i></i><i></i>
                    <span class="browser__url">{{ hostOf(showcaseProjects[showcaseIndex()].demo) }}</span>
                  </div>
                  <div class="browser__screen">
                    @for (project of showcaseProjects; track project.id; let i = $index) {
                      <img
                        class="browser__shot"
                        [class.is-active]="i === showcaseIndex()"
                        [class.is-prev]="i === showcasePrev()"
                        [src]="'img/' + project.image + '-640.webp'"
                        [attr.srcset]="'img/' + project.image + '-640.webp 640w, img/' + project.image + '-1280.webp 1280w'"
                        sizes="(min-width: 1024px) 46rem, 90vw"
                        [width]="project.imageWidth"
                        [height]="project.imageHeight"
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Angular Lab spotlight: a phone that grows into a desktop screen as you scroll -->
        <div #spot class="spot">
          <div class="spot__inner container mx-auto px-6">
            <div class="spot__copy">
              <h3 class="spot__title spot__title--copy font-display font-bold text-text-main">From phone to desktop.</h3>
              <p class="spot__lede text-text-muted">{{ lab.description }}</p>
              <ul class="spot__features">
                @for (feature of spotFeatures; track feature) {
                  <li>{{ feature }}</li>
                }
              </ul>
              <div class="showcase__actions">
                <app-button variant="primary" size="md" (click)="openLink(lab.demo)">{{ lab.demoLabel }}</app-button>
                <app-button variant="outline" size="md" (click)="openLink(lab.github)">{{ lab.sourceLabel }}</app-button>
                <a class="spot__case" href="/work/angular-lab">Read the case study &rarr;</a>
              </div>
            </div>

            <div #deviceCol class="spot__col">
              <!-- Narrow screens pin this whole column, so it carries its own heading -->
              <div class="spot__pin">
                <h3 class="spot__title spot__title--pin font-display font-bold text-text-main">From phone to desktop.</h3>
                <p class="spot__intro text-text-muted">One Angular app for every screen. Keep scrolling: the phone grows into a desktop.</p>
              </div>
              <div class="spot__stage">
              <!-- Wide screens open with three phones; the outer two swing away as you scroll -->
              <div #sideLeft class="sphone sphone--left" aria-hidden="true">
                <ng-container [ngTemplateOutlet]="iphone" [ngTemplateOutletContext]="{ side: 'left', src: labPhone[1].base }" />
              </div>
              <div #sideRight class="sphone sphone--right" aria-hidden="true">
                <ng-container [ngTemplateOutlet]="iphone" [ngTemplateOutletContext]="{ side: 'right', src: 'img/angular-lab/phone-workspace' }" />
              </div>
              <div #device class="device" aria-hidden="true">
                <span #notch class="device__notch"></span>
                <div class="device__chrome">
                  <i></i><i></i><i></i>
                  <span class="browser__url">{{ hostOf(lab.demo) }}</span>
                </div>
                <div class="device__screen">
                  <div #phoneStack class="stack">
                    @for (screen of labPhone; track screen.base; let i = $index) {
                      <img
                        class="shot"
                        [class.is-on]="i === 0"
                        [src]="screen.base + '-390.webp'"
                        [attr.srcset]="screen.base + '-390.webp 390w, ' + screen.base + '-780.webp 780w'"
                        sizes="20rem"
                        width="390"
                        height="844"
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    }
                  </div>
                  <div #deskStack class="stack stack--desk">
                    @for (screen of labDesk; track screen.base) {
                      <img
                        class="shot"
                        [src]="screen.base + '-640.webp'"
                        [attr.srcset]="screen.base + '-640.webp 640w, ' + screen.base + '-1280.webp 1280w'"
                        sizes="42rem"
                        width="1280"
                        height="800"
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    }
                  </div>
                </div>
              </div>
              </div>
              <p class="spot__caption">
                <strong #spotCaption>{{ labPhone[0].name }}</strong>
                <span #spotNote>{{ labPhone[0].note }}</span>
              </p>
            </div>
          </div>
        </div>
      } @else {
      <!-- Left Navigation Button (Pushed to Viewport Edge) -->
      <button
        type="button"
        (click)="prevProject()"
        class="absolute max-md:hidden left-4 lg:left-8 top-1/2 -translate-y-1/2 z-50 p-4 rounded-full border border-gray-200/80 dark:border-white/10 bg-white/70 dark:bg-[#0a0a1a]/70 hover:bg-white dark:hover:bg-[#121226] text-gray-800 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 hover:border-primary-500/50 dark:hover:border-primary-500/50 shadow-md hover:shadow-lg shadow-primary-500/5 hover:shadow-primary-500/15 dark:shadow-primary-500/10 dark:hover:shadow-primary-500/30 hover:scale-105 active:scale-95 transition-all duration-300 backdrop-blur-md"
        aria-label="Previous project"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2.5"
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      <!-- Right Navigation Button (Pushed to Viewport Edge) -->
      <button
        type="button"
        (click)="nextProject()"
        class="absolute max-md:hidden right-4 lg:right-8 top-1/2 -translate-y-1/2 z-50 p-4 rounded-full border border-gray-200/80 dark:border-white/10 bg-white/70 dark:bg-[#0a0a1a]/70 hover:bg-white dark:hover:bg-[#121226] text-gray-800 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 hover:border-primary-500/50 dark:hover:border-primary-500/50 shadow-md hover:shadow-lg shadow-primary-500/5 hover:shadow-primary-500/15 dark:shadow-primary-500/10 dark:hover:shadow-primary-500/30 hover:scale-105 active:scale-95 transition-all duration-300 backdrop-blur-md"
        aria-label="Next project"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2.5"
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>

      <div class="container mx-auto px-6 relative z-10 w-full max-w-7xl">
        <div class="text-center mb-16">
          <h2
            appReveal
            class="text-4xl md:text-6xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-400 dark:to-primary-600 drop-shadow-[0_2px_8px_var(--primary-200)] dark:drop-shadow-[0_0_12px_var(--primary-900)] transition-all duration-700"
          >
            Featured Work
          </h2>
          <p
            appReveal
            [delay]="100"
            class="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-base transition-colors duration-700"
          >
            Selected projects, from Angular and React apps to a UI/UX case study. Use the arrows,
            swipe, or click a card to see the details.
          </p>
        </div>

        <!-- 3D Carousel Wrapper -->
        <div class="relative w-full max-w-5xl mx-auto flex items-center justify-center">
          <!-- 3D Carousel Container -->
          <div
            #carouselContainer
            class="relative h-[540px] w-full touch-pan-y select-none"
            style="perspective: 1000px;"
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured projects"
            (pointerdown)="onPointerDown($event)"
            (mousemove)="onMouseMove($event)"
            (mouseleave)="onMouseLeave()"
            (mouseenter)="isHoveringContainer.set(true)"
            appReveal
            [delay]="200"
          >
            <div
              class="absolute inset-0 transition-transform duration-1000 ease-[cubic-bezier(0.25,0.8,0.25,1)]"
              style="transform-style: preserve-3d;"
              [style.transform]="containerTransform()"
            >
              @for (project of projects; track project.id; let i = $index) {
                <div
                  class="absolute top-0 left-1/2 w-full max-w-[280px] md:max-w-[330px] h-full -translate-x-1/2 transition-all duration-[900ms] ease-[cubic-bezier(0.25,0.8,0.25,1)] cursor-pointer group rounded-[2rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4 focus-visible:ring-offset-bg-main"
                  [style]="getCardStyle(i)"
                  role="button"
                  tabindex="0"
                  [attr.aria-label]="(activeIndex() === i ? 'Open details for ' : 'Show ') + project.title"
                  [attr.aria-current]="activeIndex() === i ? 'true' : null"
                  (click)="onCardClick(i)"
                  (keydown.enter)="onCardClick(i)"
                  (keydown.space)="$event.preventDefault(); onCardClick(i)"
                  (mouseenter)="onCardHover(i)"
                  (mouseleave)="hoveredCardIndex.set(null)"
                >
                  <!-- Card Content -->
                  <div
                    class="w-full h-full bg-white/70 dark:bg-[#0a0a1a]/70 backdrop-blur-xl border border-gray-200/80 dark:border-white/10 rounded-[2rem] overflow-hidden flex flex-col relative transition-all duration-700 ease-out"
                    [class.shadow-[0_10px_25px_rgba(0,0,0,0.02)]]="!isActive(i)"
                    [class.dark:shadow-none]="!isActive(i)"
                    [class.shadow-[0_12px_32px_var(--primary-400)]]="isActive(i)"
                    [class.dark:shadow-[0_0_30px_var(--primary-600)]]="isActive(i)"
                    [class.border-primary-400/60]="isActive(i)"
                    [class.dark:border-primary-500/60]="isActive(i)"
                  >
                    <!-- Image Container -->
                    <div
                      class="h-40 md:h-44 w-full relative overflow-hidden border-b border-gray-200/40 dark:border-white/5"
                    >
                      <div
                        class="absolute inset-0 bg-gradient-to-t from-primary-400 via-transparent to-transparent dark:from-[#0a0a1a] z-10"
                      ></div>
                      <img
                        [src]="'img/' + project.image + '-640.webp'"
                        [attr.srcset]="'img/' + project.image + '-640.webp 640w, img/' + project.image + '-1280.webp 1280w'"
                        sizes="330px"
                        [width]="project.imageWidth"
                        [height]="project.imageHeight"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        class="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                      />

                      <!-- Overlay glow on hover/active -->
                      <div
                        class="absolute inset-0 bg-primary-500/10 dark:bg-primary-500/20 mix-blend-overlay opacity-0 transition-opacity duration-700"
                        [class.opacity-100]="isActive(i)"
                      ></div>

                      <!-- View Details Hover Indicator for the active card -->
                      @if (activeIndex() === i) {
                        <div
                          class="absolute inset-0 bg-black/40 z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        >
                          <span
                            class="text-white text-xs md:text-sm font-bold view-details-btn py-2 px-4 rounded-full shadow-lg flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
                          >
                            <svg
                              class="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2.5"
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                              <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
                            View Details
                          </span>
                        </div>
                      }
                    </div>

                    <!-- Details content -->
                    <div class="p-6 flex-grow flex flex-col z-20 relative">
                      <div class="flex flex-wrap gap-2 mb-3">
                        @for (tag of project.tags.slice(0, 3); track tag) {
                          <span
                            class="project-tag text-[11px] uppercase tracking-wider font-bold px-3 py-1.5 rounded-full backdrop-blur-md transition-colors duration-300"
                          >
                            {{ tag }}
                          </span>
                        }
                        @if (project.tags.length > 3) {
                          <span
                            class="text-[11px] uppercase tracking-wider font-bold px-3 py-1.5 rounded-full bg-gray-100 text-gray-500 border border-gray-200 dark:bg-white/5 dark:text-gray-400 dark:border-white/10"
                          >
                            +{{ project.tags.length - 3 }}
                          </span>
                        }
                      </div>

                      <h3
                        class="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-300"
                      >
                        {{ project.title }}
                      </h3>
                      <p
                        class="text-gray-600 dark:text-gray-400 text-xs md:text-sm line-clamp-3 mb-4 flex-grow leading-relaxed"
                      >
                        {{ project.description }}
                      </p>

                      <!-- Action buttons on Card -->
                      <div class="flex flex-col gap-2 mt-auto w-full md:flex-row md:gap-3">
                        <app-button
                          variant="primary"
                          size="md"
                          class="block w-full md:flex-1"
                          className="!w-full !px-4 font-bold shadow-md hover:scale-105 active:scale-95 transition-all duration-300"
                          (click)="$event.stopPropagation(); openLink(project.demo)"
                        >
                          {{ project.demoLabel }}
                        </app-button>
                        <app-button
                          variant="outline"
                          size="md"
                          class="block w-full md:flex-1"
                          className="!w-full !px-4 font-bold hover:scale-105 active:scale-95 transition-all duration-300"
                          (click)="$event.stopPropagation(); openLink(project.github)"
                        >
                          {{ project.sourceLabel }}
                        </app-button>
                      </div>
                    </div>

                    <!-- Ambient Glow Underlays -->
                    <div
                      class="absolute inset-0 bg-gradient-to-tr from-primary-500/0 via-primary-500/5 to-primary-500/10 pointer-events-none transition-opacity duration-700"
                      [class.opacity-100]="isActive(i)"
                      [class.opacity-0]="!isActive(i)"
                    ></div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Pagination / Indicator Dots -->
        <div
          class="flex justify-center items-center gap-2 mt-10 z-20 relative"
          appReveal
          [delay]="300"
        >
          @for (project of projects; track project.id; let i = $index) {
            <button
              type="button"
              (click)="activeIndex.set(i)"
              class="group/dot flex items-center justify-center h-8 px-1 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              [attr.aria-label]="'Go to ' + project.title"
              [attr.aria-current]="i === activeIndex() ? 'true' : null"
            >
              <span
                class="block h-2.5 rounded-full transition-all duration-500"
                [class]="
                  i === activeIndex()
                    ? 'w-10 bg-primary-600 dark:bg-primary-500'
                    : 'w-2.5 bg-black/20 dark:bg-white/30 group-hover/dot:bg-black/30 dark:group-hover/dot:bg-white/50'
                "
              ></span>
            </button>
          }
        </div>
      </div>

      }

      <!-- Detailed Project Modal Overlay -->
      @if (selectedProject(); as project) {
        <div
          class="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-black/70 animate-modal-overlay"
          (click)="closeProjectDetails()"
        >
          <!-- Modal Container -->
          <div
            role="dialog"
            data-lenis-prevent
            aria-modal="true"
            aria-labelledby="project-dialog-title"
            (keydown)="trapFocus($event)"
            class="relative w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-[2rem] bg-white dark:bg-[#0f172a] backdrop-blur-2xl border border-gray-200 dark:border-white/10 shadow-2xl p-6 md:p-10 flex flex-col md:grid md:grid-cols-12 gap-8 animate-modal-content"
            (click)="$event.stopPropagation()"
          >
            <!-- Close Button -->
            <button
              #dialogClose
              type="button"
              (click)="closeProjectDetails()"
              class="absolute top-4 right-4 z-[110] p-2.5 rounded-full border border-gray-200/80 dark:border-white/10 bg-white/80 dark:bg-[#0a0a1a]/80 hover:bg-red-50 dark:hover:bg-red-950/20 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-500/30 transition-all duration-300 shadow-sm"
              aria-label="Close details"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            <!-- Left Column: Image, Category, Buttons -->
            <div class="md:col-span-5 flex flex-col gap-6">
              <div
                class="relative rounded-2xl overflow-hidden border border-gray-200/50 dark:border-white/10 modal-image-container aspect-video md:aspect-[4/3] bg-gray-100 dark:bg-black/30"
              >
                <img
                  [src]="'img/' + project.image + '-640.webp'"
                  [attr.srcset]="'img/' + project.image + '-640.webp 640w, img/' + project.image + '-1280.webp 1280w'"
                  sizes="(max-width: 768px) 90vw, 360px"
                  [width]="project.imageWidth"
                  [height]="project.imageHeight"
                  [alt]="project.title + ' screenshot'"
                  class="w-full h-full object-cover"
                />
                <div
                  class="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-gray-900/70 dark:bg-black/60 text-white backdrop-blur-md border border-white/20 shadow-lg"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-primary-400" aria-hidden="true"></span>
                  {{ project.category }}
                </div>
              </div>

              <!-- Action buttons inside Modal -->
              <div class="flex gap-2 w-full flex-row md:gap-4">
                <app-button
                  variant="primary"
                  size="md"
                  class="block w-full md:flex-1"
                  className="!w-full !px-4 font-bold shadow-lg hover:scale-[1.02] active:scale-95 transition-all duration-300 py-3"
                  (click)="openLink(project.demo)"
                >
                  {{ project.demoLabel }}
                </app-button>
                <app-button
                  variant="outline"
                  size="md"
                  class="block w-full md:flex-1"
                  className="!w-full !px-4 font-bold hover:scale-[1.02] active:scale-95 transition-all duration-300 py-3"
                  (click)="openLink(project.github)"
                >
                  {{ project.sourceLabel }}
                </app-button>
              </div>
            </div>

            <!-- Right Column: Details, Features, Tags -->
            <div class="md:col-span-7 flex flex-col gap-6 justify-center">
              <div>
                <h3
                  id="project-dialog-title"
                  class="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-2 leading-tight"
                >
                  {{ project.title }}
                </h3>
                <div
                  class="h-1 w-20 bg-gradient-to-r from-primary-500 to-purple-600 rounded-full"
                ></div>
              </div>

              <div>
                <p class="text-gray-600 dark:text-gray-300 text-sm md:text-base leading-relaxed">
                  {{ project.detailedDescription || project.description }}
                </p>
              </div>

              @if (project.features && project.features.length > 0) {
                <div>
                  <h4
                    class="text-md font-bold text-gray-800 dark:text-gray-200 mb-3 uppercase tracking-wider text-xs"
                  >
                    Key Features & Milestones
                  </h4>
                  <ul class="space-y-2">
                    @for (feature of project.features; track feature) {
                      <li
                        class="flex items-start gap-2.5 text-xs md:text-sm text-gray-600 dark:text-gray-400 leading-normal"
                      >
                        <svg
                          class="w-5 h-5 text-primary-500 mt-0.5 flex-shrink-0"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2.5"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span>{{ feature }}</span>
                      </li>
                    }
                  </ul>
                </div>
              }

              <div>
                <h4
                  class="text-md font-bold text-gray-400 dark:text-gray-500 mb-3 uppercase tracking-wider text-xs"
                >
                  Technologies Used
                </h4>
                <div class="flex flex-wrap gap-2">
                  @for (tag of project.tags; track tag) {
                    <span
                      class="project-tag text-[11px] uppercase tracking-wider font-bold px-3 py-1.5 rounded-full backdrop-blur-md"
                    >
                      {{ tag }}
                    </span>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    </section>

    <!-- A white-titanium iPhone, built as a thick slab of layers: front glass, a back with the camera
         plateau, side buttons, and a stack of rounded slices that make the rim. -->
    <ng-template #iphone let-side="side" let-src="src">
      <div class="sphone__persp">
        <div class="sphone__body" [attr.data-side]="side">
          @for (slab of slabs; track slab.z) {
            <i class="sphone__slab" [style.--z]="slab.z" [style.--l]="slab.l"></i>
          }
          <span class="sphone__btn sphone__btn--a"></span>
          <span class="sphone__btn sphone__btn--b"></span>
          <span class="sphone__btn sphone__btn--c"></span>
          <div class="sphone__face sphone__front">
            <img [src]="src + '-390.webp'" alt="" width="390" height="844" loading="lazy" decoding="async" />
            <span class="sphone__island"></span>
            <span class="sphone__glare"></span>
          </div>
          <div class="sphone__face sphone__back">
            <span class="sphone__sheen"></span>
            <span class="sphone__plateau">
              @if (side === 'left') {
                <svg class="sphone__cam" viewBox="0 0 100 100" aria-hidden="true">
                  <defs>
                    <linearGradient id="camRing" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stop-color="#d4d7de" />
                      <stop offset="0.4" stop-color="#7a7e88" />
                      <stop offset="1" stop-color="#25282e" />
                    </linearGradient>
                    <radialGradient id="camGlass" cx="0.38" cy="0.34" r="0.75">
                      <stop offset="0" stop-color="#2b2d57" />
                      <stop offset="0.35" stop-color="#0c0e1b" />
                      <stop offset="1" stop-color="#020307" />
                    </radialGradient>
                    <radialGradient id="camCoat" cx="0.5" cy="0.5" r="0.5">
                      <stop offset="0.55" stop-color="#3b2a6e" stop-opacity="0" />
                      <stop offset="0.88" stop-color="#5b3fae" stop-opacity="0.5" />
                      <stop offset="1" stop-color="#2a7f9f" stop-opacity="0.4" />
                    </radialGradient>
                    <radialGradient id="camFlash" cx="0.4" cy="0.35" r="0.7">
                      <stop offset="0" stop-color="#fffbe6" />
                      <stop offset="1" stop-color="#cdb878" />
                    </radialGradient>
                  </defs>
                  @for (lens of lenses; track lens.x) {
                    <g [attr.transform]="'translate(' + lens.x + ' ' + lens.y + ')'">
                      <circle r="20" cy="1.6" fill="#000" opacity="0.45" />
                      <circle r="19" fill="url(#camRing)" />
                      <circle r="16.4" fill="#0a0b10" />
                      <circle r="15.2" fill="none" stroke="#3d4048" stroke-width="0.6" />
                      <circle r="14.2" fill="url(#camGlass)" />
                      <circle r="14.2" fill="url(#camCoat)" />
                      <circle r="9.6" fill="none" stroke="#1c1f33" stroke-width="1" />
                      <circle r="5.2" fill="#06070c" stroke="#2c3046" stroke-width="0.6" />
                      <ellipse cx="-5" cy="-6.5" rx="4.4" ry="2.3" transform="rotate(-35)" fill="#fff" opacity="0.22" />
                      <circle cx="5.5" cy="6" r="1.1" fill="#8472e0" opacity="0.6" />
                    </g>
                  }
                  <circle cx="82" cy="17" r="7" fill="url(#camRing)" />
                  <circle cx="82" cy="17" r="5" fill="url(#camFlash)" />
                  <circle cx="62" cy="13" r="1.7" fill="#040508" />
                  <circle cx="82" cy="83" r="7.4" fill="url(#camRing)" />
                  <circle cx="82" cy="83" r="5.4" fill="#05060a" />
                  <ellipse cx="80.5" cy="81" rx="2.2" ry="1.2" transform="rotate(-35 80.5 81)" fill="#fff" opacity="0.18" />
                </svg>
              }
            </span>
          </div>
        </div>
      </div>
    </ng-template>
  `,
  styles: `
    /* ── Desktop showcase: a pinned stage whose index follows the scroll ── */
    .showcase,
    .spot {
      display: flex;
      min-height: 100svh;
    }

    .showcase__inner,
    .spot__inner {
      min-height: 100svh;
      padding-top: 7rem;
      padding-bottom: 2.5rem;
    }

    .showcase__inner {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .showcase__title,
    .spot__title {
      font-size: clamp(2.25rem, 4.4vw, 4.25rem);
      line-height: 1;
      letter-spacing: -0.03em;
    }

    .showcase__title {
      margin-bottom: clamp(1rem, 3vh, 2.25rem);
    }

    .showcase__grid {
      display: grid;
      grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
      gap: clamp(2rem, 5vw, 5rem);
      align-items: center;
    }

    .showcase__list {
      display: flex;
      flex-direction: column;
      gap: clamp(0.2rem, 1.1vh, 0.7rem);
      margin: 0;
      padding: 0 0 0 2.25rem;
      list-style: none;
    }

    .showcase__item {
      position: relative;
    }

    .showcase__name {
      position: relative;
      display: block;
      padding: 0.15em 0;
      border-radius: 6px;
      text-align: left;
      font-size: clamp(1.375rem, min(2.7vw, 4.4vh), 2.875rem);
      font-weight: 700;
      line-height: 1.15;
      letter-spacing: -0.025em;
      color: var(--text-muted);
      opacity: 0.55;
      transition:
        color 0.3s ease,
        opacity 0.3s ease;
    }

    .showcase__name:hover {
      color: var(--text-main);
      opacity: 0.85;
    }

    .showcase__name:focus-visible {
      outline: 2px solid var(--primary-500);
      outline-offset: 4px;
    }

    .showcase__item.is-active .showcase__name {
      color: var(--text-main);
      opacity: 1;
    }

    .showcase__arrow {
      position: absolute;
      left: -2.25rem;
      top: 50%;
      width: 1.5rem;
      height: 1.5rem;
      margin-top: -0.75rem;
      color: var(--primary-500);
      opacity: 0;
      translate: -0.75rem 0;
      transition:
        opacity 0.3s ease,
        translate 0.45s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .showcase__item.is-active .showcase__arrow {
      opacity: 1;
      translate: 0 0;
    }

    /* The active item opens to show its details; rows animate 0fr to 1fr, so no height tween. */
    .showcase__info {
      display: grid;
      grid-template-rows: 0fr;
      opacity: 0;
      transition:
        grid-template-rows 0.5s cubic-bezier(0.16, 1, 0.3, 1),
        opacity 0.25s ease;
    }

    .showcase__item.is-active .showcase__info {
      grid-template-rows: 1fr;
      opacity: 1;
      transition-delay: 0s, 0.12s;
    }

    .showcase__info-inner {
      min-height: 0;
      overflow: hidden;
      padding: 0.25rem 0.25rem 0.5rem;
    }

    .showcase__desc {
      max-width: 30rem;
      margin: 0.35rem 0 0.9rem;
      font-size: clamp(0.9375rem, 1.1vw, 1.0625rem);
      line-height: 1.55;
      color: var(--text-muted);
    }

    .showcase__tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .showcase__tag {
      padding: 0.25rem 0.65rem;
      border: 1px solid var(--border-main);
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .showcase__tag--cat {
      border-color: var(--primary-500);
      color: var(--primary-500);
    }

    .showcase__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 1rem;
    }

    .spot__case {
      display: inline-flex;
      align-items: center;
      padding: 0.5rem 0.4rem;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--primary-500);
      transition: color 0.2s;
    }

    .spot__case:hover {
      color: var(--text-main);
    }

    /* ── Browser frame with screenshots that wipe in over each other ── */
    .showcase__preview {
      display: flex;
      justify-content: center;
    }

    .browser {
      display: flex;
      flex-direction: column;
      width: min(100%, calc((100svh - 15rem) * 1.6), 46rem);
      aspect-ratio: 16 / 10;
      overflow: hidden;
      border: 1px solid var(--border-main);
      border-radius: 14px;
      background: #0b0d12;
      box-shadow: 0 40px 80px -40px rgb(2 6 23 / 0.6);
    }

    .browser__bar,
    .device__chrome {
      display: flex;
      flex: none;
      align-items: center;
      gap: 0.4rem;
      background: #12151c;
    }

    .browser__bar {
      height: 2.25rem;
      padding: 0 0.9rem;
      border-bottom: 1px solid rgb(255 255 255 / 0.06);
    }

    .browser__bar i,
    .device__chrome i {
      flex: none;
      width: 0.65rem;
      height: 0.65rem;
      border-radius: 50%;
      background: #2c3240;
    }

    .browser__url {
      display: flex;
      align-items: center;
      flex: 1;
      max-width: 18rem;
      height: 1.35rem;
      margin-left: 0.9rem;
      padding: 0 0.7rem;
      overflow: hidden;
      border-radius: 9999px;
      background: #0b0d12;
      font: 500 0.72rem/1 ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #7c859b;
      white-space: nowrap;
    }

    .browser__screen {
      position: relative;
      flex: 1;
      min-height: 0;
      background: #000;
    }

    /* Hidden by default; the active shot wipes down over the previous one, which stays
       put underneath until the next change. */
    .browser__shot {
      position: absolute;
      inset: 0;
      z-index: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top;
      opacity: 0;
      clip-path: inset(0 0 100% 0);
    }

    .browser__shot.is-prev {
      z-index: 1;
      opacity: 1;
      clip-path: inset(0);
    }

    .browser__shot.is-active {
      z-index: 2;
      opacity: 1;
      clip-path: inset(0);
      transition: clip-path 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }

    /* ── Angular Lab spotlight: one frame that morphs from a phone to a desktop window ── */
    .spot__inner {
      display: grid;
      grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
      gap: clamp(2rem, 5vw, 5rem);
      align-items: center;
    }

    .spot__title {
      margin-bottom: 1.25rem;
    }

    .spot__lede {
      max-width: 30rem;
      margin-bottom: 1.25rem;
      font-size: clamp(1rem, 1.25vw, 1.1875rem);
      line-height: 1.6;
    }

    .spot__features {
      display: grid;
      gap: 0.55rem;
      max-width: 30rem;
      margin: 0 0 0.5rem;
      padding: 0;
      list-style: none;
      font-size: clamp(0.875rem, 1vw, 1rem);
      line-height: 1.5;
      color: var(--text-muted);
    }

    .spot__features li {
      position: relative;
      padding-left: 1.25rem;
    }

    .spot__features li::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0.55em;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--primary-500);
    }

    .spot__col {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      --phone-h: min(34rem, calc(100svh - 13rem));
    }

    .device {
      --bezel: 0.7rem;
      --radius: 2.4rem;
      --chrome: 0rem;
      position: relative;
      display: flex;
      flex-direction: column;
      width: calc(var(--phone-h) * 0.47);
      height: var(--phone-h);
      padding: var(--bezel);
      border: 2px solid #4f535c;
      border-radius: var(--radius);
      background: #05070a;
      box-shadow: 0 40px 80px -40px rgb(2 6 23 / 0.7), inset 0 0 0 1px rgb(255 255 255 / 0.06);
    }

    .device__notch {
      position: absolute;
      top: calc(var(--bezel) + 0.4rem);
      left: 50%;
      z-index: 3;
      width: 26%;
      height: 0.85rem;
      translate: -50% 0;
      border-radius: 9999px;
      background: #05070b;
    }

    .device__chrome {
      height: var(--chrome);
      padding: 0 0.8rem;
      overflow: hidden;
      border-radius: max(0px, calc(var(--radius) - var(--bezel))) max(0px, calc(var(--radius) - var(--bezel))) 0 0;
    }

    .device__screen {
      position: relative;
      flex: 1;
      min-height: 0;
      overflow: hidden;
      border-radius: max(0px, calc(var(--radius) - var(--bezel)));
      background: #000;
    }

    .stack {
      position: absolute;
      inset: 0;
    }

    .spot__stage {
      display: flex;
      justify-content: center;
      width: 100%;
    }

    /* The two phones beside the middle one (wide screens only; see the media query below). */
    .sphone {
      --w: calc(var(--phone-h) * 0.47);
      --depth: calc(var(--w) * 0.11);
      --step: calc(var(--depth) / 12);
      --r: calc(var(--w) * 0.15);
      display: none;
    }

    .sphone__persp {
      width: 100%;
      height: 100%;
      perspective: 1100px;
    }

    .sphone__body {
      position: relative;
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
    }

    .sphone__slab {
      position: absolute;
      inset: 0;
      border-radius: var(--r);
      background: hsl(220 7% calc(var(--l) * 1%));
      transform: translateZ(calc(var(--z) * var(--step)));
    }

    .sphone__face {
      position: absolute;
      inset: 0;
      overflow: hidden;
      border-radius: var(--r);
      backface-visibility: hidden;
    }

    /* Front: thin black bezel inside a silver rim, the screen, a dynamic island and a glare */
    .sphone__front {
      padding: calc(var(--w) * 0.025);
      border: calc(var(--w) * 0.012) solid #4a4d55;
      background: #040506;
      transform: translateZ(calc(var(--depth) / 2));
    }

    .sphone__front img {
      width: 100%;
      height: 100%;
      border-radius: calc(var(--r) - var(--w) * 0.03);
      object-fit: cover;
      object-position: top;
    }

    .sphone__island {
      position: absolute;
      top: 2.2%;
      left: 50%;
      width: 28%;
      height: 2.6%;
      transform: translateX(-50%);
      border-radius: 9999px;
      background: #000;
    }

    .sphone__glare {
      position: absolute;
      inset: 0;
      background: linear-gradient(115deg, rgb(255 255 255 / 0.14), transparent 38%, transparent 70%, rgb(255 255 255 / 0.05));
      pointer-events: none;
    }

    /* Back: frosted glass in a silver rim, with the camera plateau raised at the top left */
    .sphone__back {
      border: calc(var(--w) * 0.014) solid #3d4047;
      background: linear-gradient(160deg, #23262d, #0f1115);
      transform: rotateY(180deg) translateZ(calc(var(--depth) / 2));
    }

    /* A soft diagonal sheen across the glass, the way a dark back catches the light */
    .sphone__sheen {
      position: absolute;
      inset: 0;
      background: linear-gradient(118deg, transparent 30%, rgb(255 255 255 / 0.07) 46%, transparent 62%);
      pointer-events: none;
    }

    .sphone__plateau {
      position: absolute;
      top: 3%;
      left: 6%;
      width: 64%;
      aspect-ratio: 1;
      border-radius: calc(var(--r) * 0.85);
      background: linear-gradient(150deg, #2e3139, #181b21);
      box-shadow: 0 6px 14px rgb(0 0 0 / 0.6), inset 0 1px 0 rgb(255 255 255 / 0.22), inset 0 0 0 1px rgb(255 255 255 / 0.07);
    }

    .sphone__cam {
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    /* The three buttons stand off the edge, at mid depth. Seen from the back the edge is on the
       other side, hence the two cases. */
    .sphone__btn {
      position: absolute;
      width: calc(var(--depth) * 0.45);
      border-radius: 2px;
      background: linear-gradient(to bottom, #6c707a, #34373e);
      left: 0;
      transform-origin: left center;
    }

    .sphone__btn--a {
      top: 15%;
      height: 5%;
    }

    .sphone__btn--b {
      top: 24%;
      height: 9%;
    }

    .sphone__btn--c {
      top: 36%;
      height: 9%;
    }

    [data-side='right'] .sphone__btn {
      left: 100%;
      transform: rotateY(90deg) translateZ(calc(var(--depth) * 0.225));
      transform-origin: left center;
    }

    [data-side='left'] .sphone__btn {
      left: 0;
      transform: rotateY(-90deg) translateZ(calc(var(--depth) * 0.225));
      transform-origin: left center;
    }

    @media (min-width: 1024px) {
      /* The stage keeps the phone's height while the middle device shrinks into a desktop
         window, so the window stays centred and the caption does not jump. */
      .spot__stage {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        min-height: var(--phone-h);
      }

      .sphone {
        position: absolute;
        top: 50%;
        left: 50%;
        z-index: 1;
        display: block;
        width: calc(var(--phone-h) * 0.47);
        height: var(--phone-h);
        margin: calc(var(--phone-h) * -0.5) 0 0 calc(var(--phone-h) * -0.235);
        pointer-events: none;
      }

      .device {
        z-index: 2;
      }

      /* The copy stays readable while a phone sweeps behind it. */
      .spot__copy {
        position: relative;
        z-index: 3;
      }
    }

    .stack--desk {
      opacity: 0;
    }

    .shot {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top;
      opacity: 0;
      transition: opacity 0.5s ease;
    }

    .shot.is-on {
      opacity: 1;
    }

    .spot__caption {
      display: grid;
      gap: 0.2rem;
      margin-top: 1.25rem;
      text-align: center;
      font-size: 0.8125rem;
      letter-spacing: 0.02em;
      color: var(--text-muted);
    }

    .spot__caption strong {
      font-size: 0.9375rem;
      color: var(--text-main);
    }

    /* Narrow screens only: the pinned column's own heading */
    .spot__pin {
      display: none;
    }

    /* ── Phones and tablets: the same scenes, stacked ── */
    @media (max-width: 1023px) {
      .showcase__inner {
        justify-content: flex-start;
        padding-top: 5.25rem;
        padding-bottom: 1.25rem;
      }

      .showcase__title,
      .spot__title {
        font-size: clamp(2rem, 8vw, 3rem);
      }

      .showcase__title {
        margin-bottom: 0.9rem;
      }

      .showcase__grid {
        grid-template-columns: minmax(0, 1fr);
        gap: 1.1rem;
      }

      /* The preview leads, then the index; it shrinks on short screens so both fit. */
      .showcase__preview {
        order: -1;
      }

      .browser {
        width: clamp(13rem, calc((100svh - 33rem) * 1.6), 100%);
      }

      .showcase__list {
        gap: 0.1rem;
        padding-left: 1.75rem;
      }

      .showcase__name {
        font-size: 1.3125rem;
      }

      .showcase__arrow {
        left: -1.75rem;
        width: 1.25rem;
        height: 1.25rem;
        margin-top: -0.625rem;
      }

      /* The details run the full width, under the arrow, to leave room for the buttons. */
      .showcase__info-inner {
        margin-left: -1.75rem;
        padding-inline: 0;
      }

      .showcase__desc {
        display: -webkit-box;
        margin: 0.2rem 0 0.6rem;
        overflow: hidden;
        font-size: 0.875rem;
        line-height: 1.5;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
      }

      /* One row of chips: the category and two tags. */
      .showcase__tags {
        flex-wrap: nowrap;
        overflow: hidden;
      }

      .showcase__tag {
        flex: none;
        padding: 0.2rem 0.55rem;
        font-size: 10px;
      }

      .showcase__tag:nth-child(n + 4) {
        display: none;
      }

      .showcase__actions {
        flex-wrap: nowrap;
        gap: 0.4rem;
        margin-top: 0.6rem;
      }
    }

    @media (max-width: 1023px) and (max-height: 760px) {
      .showcase__inner {
        padding-top: 4.75rem;
      }

      .showcase__title {
        margin-bottom: 0.6rem;
      }

      .showcase__grid {
        gap: 0.8rem;
      }

      .showcase__name {
        font-size: 1.125rem;
      }

      .showcase__desc {
        -webkit-line-clamp: 2;
      }
    }

    @media (max-width: 1023px) {
      /* The copy scrolls by as ordinary text; only the device column pins. */
      .spot {
        min-height: 0;
      }

      .spot__inner {
        --room: calc(100svh - 21rem);
        grid-template-columns: minmax(0, 1fr);
        gap: 2.5rem;
        min-height: 0;
        padding-top: 1rem;
        padding-bottom: 2rem;
      }

      .spot__title--copy {
        display: none;
      }

      /* The pinned column comes first: heading, a line of explanation, the device. The
         lede, features and buttons follow once it lets go. By then the device has shrunk
         from a phone to a desktop window, but the column keeps its pinned height, so the
         text is pulled up by the difference (the desktop window's height, as in the
         scene's deskH, minus the phone's). */
      .spot__col {
        --phone-h: min(34rem, var(--room));
        order: -1;
        justify-content: flex-start;
      }

      .spot__copy {
        --desk-w: min(100vw - 3rem, 42rem, calc(var(--room) * 1.45));
        margin-top: calc(2.85rem + (var(--desk-w) - 0.6rem) * 0.625 - min(34rem, var(--room)));
      }

      .spot__pin {
        display: block;
        margin-bottom: 1.25rem;
        text-align: center;
      }

      .spot__title--pin {
        margin-bottom: 0.5rem;
        font-size: clamp(1.75rem, 7vw, 2.5rem);
      }

      .spot__intro {
        max-width: 24rem;
        margin: 0 auto;
        font-size: 0.9375rem;
        line-height: 1.5;
      }

      .spot__caption {
        margin-top: 1rem;
      }
    }

    @media (max-width: 1023px) and (max-height: 700px) {
      .spot__inner {
        --room: calc(100svh - 17rem);
      }

      .spot__intro {
        display: none;
      }
    }
  `,
})
export class ProjectsComponent implements AfterViewInit, OnDestroy {
  public themeService = inject(ThemeService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private ngZone = inject(NgZone);
  private motion = inject(MotionService);
  private dialogClose = viewChild<ElementRef<HTMLButtonElement>>('dialogClose');
  private returnFocusTo: HTMLElement | null = null;
  private removeDragListeners: (() => void) | null = null;
  activeIndex = signal(2); // Start with third project (middle of 5) active
  hoveredCardIndex = signal<number | null>(null);
  isHoveringContainer = signal(false);
  selectedProject = signal<Project | null>(null);

  /** With motion allowed (on any screen): a pinned, scroll-driven index instead of the carousel. */
  readonly showcase = signal(typeof window !== 'undefined' && !this.motion.prefersReducedMotion);
  readonly showcaseIndex = signal(0);
  readonly showcasePrev = signal(-1);
  private stage = viewChild<ElementRef<HTMLElement>>('stage');
  private spot = viewChild<ElementRef<HTMLElement>>('spot');
  private device = viewChild<ElementRef<HTMLElement>>('device');
  private deviceCol = viewChild<ElementRef<HTMLElement>>('deviceCol');
  private notch = viewChild<ElementRef<HTMLElement>>('notch');
  private phoneStack = viewChild<ElementRef<HTMLElement>>('phoneStack');
  private deskStack = viewChild<ElementRef<HTMLElement>>('deskStack');
  private spotCaption = viewChild<ElementRef<HTMLElement>>('spotCaption');
  private spotNote = viewChild<ElementRef<HTMLElement>>('spotNote');
  private sideLeft = viewChild<ElementRef<HTMLElement>>('sideLeft');
  private sideRight = viewChild<ElementRef<HTMLElement>>('sideRight');
  private listTrigger?: { start: number; end: number };
  private revertScenes?: () => void;

  mouseX = signal(0.5);
  mouseY = signal(0.5);

  carouselWidth = signal(500);
  dragOffset = signal(0);
  isDragging = signal(false);

  isPointerDown = false;
  startX = 0;
  startY = 0;
  preventClick = false;

  fractionalActiveIndex = computed(() => {
    const active = this.activeIndex();
    const offset = this.dragOffset();
    const width = this.carouselWidth();
    return active - (offset / width);
  });

  projects: Project[] = [
    {
      id: 1,
      title: 'Yummy Food App',
      description:
        'A delightful recipes hub and food discovery web application built to help users browse, save, and learn new cooking secrets.',
      detailedDescription:
        'A sleek client application optimized for fast delivery. It queries recipe databases to display complete ingredient listings, nutritional metrics, and preparation steps in a gorgeous CSS grid layout.',
      category: 'JavaScript',
      image: 'yummy',
      imageWidth: 1280,
      imageHeight: 647,
      demoLabel: 'Live Demo',
      sourceLabel: 'GitHub',
      tags: ['HTML5', 'CSS3', 'JavaScript', 'jQuery', 'Bootstrap'],
      github: 'https://github.com/YoussefEzzat17/Yummy',
      demo: 'https://youssefezzat17.github.io/Yummy/',
      features: [
        'Comprehensive recipe database search with semantic categories',
        'Detailed ingredient lists with volume measurements and scale options',
        'Step-by-step cooking guides with interactive checkable instructions',
        'Interactive preparation time and nutritional breakdowns',
        'Bookmarks system to save favorite recipes locally',
      ],
    },
    {
      id: 2,
      title: 'Movie App',
      description:
        'An elegant and highly interactive movie indexing and discovery application featuring instant search, beautiful sliders, and dynamic pagination.',
      detailedDescription:
        'A reactive single-page app designed to query, index, and preview movies, series, and cast details. It leverages Context API for state management, beautiful CSS animations, and full page pagination overlays.',
      category: 'React',
      image: 'movie-app',
      imageWidth: 1280,
      imageHeight: 655,
      demoLabel: 'Live Demo',
      sourceLabel: 'GitHub',
      tags: ['React', 'React Router', 'Context API', 'Bootstrap', 'Animations'],
      github: 'https://github.com/YoussefEzzat17/React-Movie',
      demo: 'https://moviereactsite.netlify.app/',
      features: [
        'Real-time search and filter with query debouncing',
        'Detailed movie information including cast list, ratings, and genre tags',
        'Dynamic infinite scroll pagination and custom carousel sliders',
        'Local storage integration for saving a personal watchlist',
        'Fully responsive layout optimized for all screen sizes',
      ],
    },
    {
      id: 3,
      title: 'Angular Lab',
      description:
        'A full platform for learning Angular: 34 interactive lessons with quizzes, live demos and in-browser coding tasks, with accounts that sync progress across devices.',
      detailedDescription:
        'Every core Angular concept is a live, interactive page instead of a slide: why it exists, an animated diagram of what happens, a live example to edit, a final quiz and a Build it task. Built with Angular 22 (standalone components, signals, signal forms, SSR) on a Spring Boot and PostgreSQL backend for accounts, progress and each learner\'s code project.',
      category: 'Angular',
      image: 'angular-lab',
      imageWidth: 1280,
      imageHeight: 800,
      demoLabel: 'Live Demo',
      sourceLabel: 'GitHub',
      tags: ['Angular 22', 'Spring Boot', 'PostgreSQL', 'TypeScript', 'Signals', 'RxJS'],
      github: 'https://github.com/YoussefEzzat17/angular-lab',
      demo: 'https://angular-lab-omega.vercel.app/',
      features: [
        '34 lessons in seven groups, each with animated diagrams, live examples and a final quiz',
        'Build it tasks in an in-browser code editor that grow one Task Board project, lesson by lesson',
        'Accounts with secure cookie sessions: progress, bookmarks and the code project sync across devices',
        'Spring Boot + PostgreSQL API with CSRF protection, rate limiting and conflict-safe saves',
        'Dashboard with streaks, XP, levels and badges, a journey map and an activity history',
        'English and Arabic, light and dark themes, and a Cmd/Ctrl+K command palette',
        'A 50-question final exam: pass it and you get a certificate, with its own page and PDF, that anyone can check',
      ],
    },
    {
      id: 4,
      title: 'VueStock Dashboard',
      description:
        'A modern dashboard to track warehouse inventory, manage store items with full-scale CRUD capabilities, and handle custom errors.',
      detailedDescription:
        'An advanced single-page application built on Vue.js to monitor stock levels, compute warehouse valuations, and process store items. Features deep integration of Vuex global state management and Vue Router navigation.',
      category: 'Vue',
      image: 'vuestock',
      imageWidth: 1280,
      imageHeight: 656,
      demoLabel: 'Demo Video',
      sourceLabel: 'GitHub',
      tags: ['Vue.js', 'Vuex', 'Vue Router', 'Axios', 'Bootstrap'],
      github: 'https://github.com/YoussefEzzat17/Vue-CRUD-Operations',
      demo: 'https://www.linkedin.com/posts/youssef-ezzat17_vuejs-vuex-compositionapi-activity-7317935274297061377-5b4N/',
      features: [
        'Real-time stock valuation and inventory health indicators',
        'Advanced product management with full CRUD capabilities',
        'Centralized global state with Vuex for consistent data flow',
        'Dynamic filtering by categories, stock levels, and price ranges',
        'Robust custom error boundary handling and validation guards',
      ],
    },
    {
      id: 5,
      title: 'Hospital UI/UX Redesign',
      description:
        'A professional, human-centered UI/UX redesign project targeting modern healthcare websites, optimized for patient empathy and streamlined appointment flows.',
      detailedDescription:
        'This project involved comprehensive user research, customer journey mapping, wireframing, high-fidelity UI design, and interactive prototyping. The goal was to redesign a hospital portal, reducing friction for booking doctor consultations and accessing medical records.',
      category: 'UI/UX',
      image: 'hospital-redesign',
      imageWidth: 1280,
      imageHeight: 726,
      demoLabel: 'Figma',
      sourceLabel: 'Behance',
      tags: ['Figma', 'UX Research', 'UI Design', 'Prototyping'],
      github: 'https://www.behance.net/gallery/220263923/Hospital-Project',
      demo: 'https://www.figma.com/proto/NofYo1GWErsFTm9x524BI7/Hospital?node-id=293-855',
      features: [
        'Complete user research, user persona profiling, and empathy mapping',
        'Optimized 3-step doctor consultation booking funnel',
        'Patient-centric medical record overview dashboard',
        'Interactive high-fidelity prototypes demonstrating micro-interactions',
        'Awwwards-inspired modern glassmorphic visual style guide',
      ],
    },
  ];

  /** Angular Lab leads the showcase (it is the flagship for Angular roles); the rest keep their order. */
  readonly showcaseProjects: Project[] = [
    ...this.projects.filter((project) => project.category === 'Angular'),
    ...this.projects.filter((project) => project.category !== 'Angular'),
  ];
  readonly lab: Project = this.showcaseProjects[0];

  /** The rim of the side phones: 13 rounded slices, a little lighter in the middle so the edge reads as rounded. */
  /** Lens centres on the camera plateau (a 100 by 100 drawing): two on the left, one in the middle right. */
  readonly lenses = [
    { x: 29, y: 28 },
    { x: 29, y: 72 },
    { x: 70, y: 50 },
  ];

  readonly slabs = Array.from({ length: 13 }, (_, i) => ({ z: i - 6, l: Math.round(36 - 22 * (Math.abs(i - 6) / 6) ** 2) }));

  /** Angular Lab pages shown on the phone, then on the desktop window. Names are the app's own pages. */
  readonly labPhone = [
    { base: 'img/angular-lab/phone-home', name: 'Home', note: '34 interactive lessons in seven groups.' },
    { base: 'img/angular-lab/phone-journey', name: 'Learning journey', note: 'A path from Newcomer to Angular Wizard, with XP.' },
    { base: 'img/angular-lab/phone-dashboard', name: 'Dashboard', note: 'Your progress, with the next step one tap away.' },
    { base: 'img/angular-lab/phone-learn-signals', name: 'A lesson', note: 'Animated diagrams and live examples.' },
    { base: 'img/angular-lab/phone-exam', name: 'Final exam', note: '50 questions, 75 minutes, pass at 70%.' },
  ];
  readonly labDesk = [
    { base: 'img/angular-lab/desktop-home', name: 'Home', note: 'The same app on a desktop: more room, same lessons.' },
    { base: 'img/angular-lab/desktop-journey', name: 'Learning journey', note: 'A path from Newcomer to Angular Wizard, with XP.' },
    { base: 'img/angular-lab/desktop-dashboard', name: 'Dashboard', note: 'Your progress, with the next step one click away.' },
    { base: 'img/angular-lab/desktop-learn-signals', name: 'A lesson', note: 'Animated diagrams and live examples.' },
    { base: 'img/angular-lab/desktop-workspace', name: 'Code workspace', note: 'Build a Task Board in an in-browser code editor.' },
    { base: 'img/angular-lab/desktop-exam', name: 'Final exam', note: '50 questions, 75 minutes, pass at 70%.' },
    { base: 'img/angular-lab/desktop-certificate', name: 'Certificate', note: 'A QR code lets anyone verify it.' },
  ];

  /** The spotlight lists two headline features plus the certificate. */
  readonly spotFeatures = [this.lab.features?.[0], this.lab.features?.[1], this.lab.features?.find((f) => /certificate/i.test(f))].filter(
    (feature): feature is string => !!feature,
  );

  ngAfterViewInit() {
    if (!this.showcase()) return;
    this.motion.whenReady().then((kit) => {
      if (!kit) return;
      this.ngZone.runOutsideAngular(() => this.buildScenes(kit));
    });
  }

  hostOf(url: string): string {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }

  /** Clicking a name scrolls to the part of the pinned stage that belongs to that project. */
  goToShowcase(index: number) {
    const trigger = this.listTrigger;
    if (!trigger) return this.setShowcase(index);
    const share = (index + 0.5) / this.showcaseProjects.length;
    this.motion.scrollTo(trigger.start + (trigger.end - trigger.start) * share);
  }

  private setShowcase(index: number) {
    if (index === this.showcaseIndex()) return;
    this.ngZone.run(() => {
      this.showcasePrev.set(this.showcaseIndex());
      this.showcaseIndex.set(index);
    });
  }

  /**
   * Two pinned scenes. The index: every project gets a share of the scroll, and the
   * arrow, details and preview follow it. The spotlight: Angular Lab's phone screens
   * cycle, the frame grows into a desktop window, and desktop screens cycle.
   */
  private buildScenes({ gsap, ScrollTrigger }: import('../../core/services/motion.service').MotionKit) {
    const stage = this.stage()?.nativeElement;
    const spot = this.spot()?.nativeElement;
    const device = this.device()?.nativeElement;
    const col = this.deviceCol()?.nativeElement;
    const notch = this.notch()?.nativeElement;
    const phoneStack = this.phoneStack()?.nativeElement;
    const deskStack = this.deskStack()?.nativeElement;
    const caption = this.spotCaption()?.nativeElement;
    const note = this.spotNote()?.nativeElement;
    const sideLeft = this.sideLeft()?.nativeElement;
    const sideRight = this.sideRight()?.nativeElement;
    if (!stage || !spot || !device || !col || !notch || !phoneStack || !deskStack || !caption || !note || !sideLeft || !sideRight) return;

    // The layout changes at 1024px; so does the scene, and matchMedia rebuilds it on resize.
    const mm = gsap.matchMedia(this.host.nativeElement);
    mm.add({ wide: '(min-width: 1024px)', narrow: '(max-width: 1023px)' }, (context) => {
      const wide = !!context.conditions?.['wide'];
      const count = this.showcaseProjects.length;
      const trigger = ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: `+=${count * (wide ? 60 : 70)}%`,
        pin: true,
        onUpdate: (self) => this.setShowcase(Math.min(count - 1, Math.floor(self.progress * count))),
      });
      this.listTrigger = trigger;

      // ── Spotlight ──
      // Wide: the whole section pins, copy beside the device. Narrow: the copy scrolls by
      // normally and only the device pins, mid-screen. The room it has must match
      // --phone-h in the styles.
      const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const room = () => window.innerHeight - (wide ? 13 : window.innerHeight <= 700 ? 17 : 21) * rem();
      const phoneH = () => Math.min(34 * rem(), room());
      const phoneW = () => phoneH() * 0.47;
      const deskW = () => Math.min(col.clientWidth, 42 * rem(), room() * 1.45);
      const deskH = () => 2.25 * rem() + 0.6 * rem() + (deskW() - 0.6 * rem()) * 0.625;

      const phones = Array.from(phoneStack.querySelectorAll<HTMLElement>('.shot'));
      const desks = Array.from(deskStack.querySelectorAll<HTMLElement>('.shot'));
      let phoneOn = 0;
      let deskOn = -1;
      const show = (list: HTMLElement[], on: number, next: number) => {
        if (on === next) return on;
        list[on]?.classList.remove('is-on');
        list[next]?.classList.add('is-on');
        return next;
      };
      const labels = { phone: this.labPhone, desk: this.labDesk };
      const update = (p: number) => {
        const lead = wide ? 0.12 : 0;
        phoneOn = show(phones, phoneOn, Math.min(phones.length - 1, Math.max(0, Math.floor(((p - lead) / (0.4 - lead)) * phones.length))));
        const d = p < 0.62 ? 0 : Math.min(desks.length - 1, Math.floor(((p - 0.62) / 0.38) * desks.length));
        deskOn = show(desks, deskOn, d);
        const now = p < 0.5 ? labels.phone[phoneOn] : labels.desk[deskOn];
        if (caption.textContent !== now.name) {
          caption.textContent = now.name;
          note.textContent = now.note;
        }
      };

      const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: wide ? spot : col,
            start: wide ? 'top top' : () => `top ${4.5 * rem()}px`,
            end: wide ? '+=300%' : '+=260%',
            scrub: 0.5,
            pin: wide ? true : col,
            invalidateOnRefresh: true,
            onUpdate: (self) => update(self.progress),
          },
        });
      timeline
        // A placeholder so the timeline spans exactly 0..1 of the scroll
        .to({}, { duration: 1 }, 0)
        .fromTo(
          device,
          { width: () => phoneW(), height: () => phoneH(), '--bezel': '0.7rem', '--radius': '2.4rem', '--chrome': '0rem' },
          { width: () => deskW(), height: () => deskH(), '--bezel': '0.3rem', '--radius': '0.9rem', '--chrome': '2.25rem', duration: 0.22, ease: 'power2.inOut' },
          0.4,
        )
        .fromTo(notch, { opacity: 1 }, { opacity: 0, duration: 0.08 }, 0.4)
        .fromTo(phoneStack, { opacity: 1 }, { opacity: 0, duration: 0.1 }, 0.42)
        .fromTo(deskStack, { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.52);

      // The opening: the outer two phones turn further, drift apart and blur away,
      // leaving the middle one to carry on. Wide only; narrow screens have no room for three.
      if (wide) {
        const gap = () => phoneW() * 1.1;
        const away = () => window.innerWidth * 0.5;
        const body = (el: HTMLElement) => el.querySelector<HTMLElement>('.sphone__body');
        timeline
          .fromTo(sideLeft, { x: () => -gap(), rotation: -6, scale: 0.86, opacity: 1, filter: 'blur(0px)' }, { x: () => -gap() - away(), rotation: -16, scale: 0.8, opacity: 0, filter: 'blur(16px)', duration: 0.13, ease: 'power2.in' }, 0)
          .fromTo(sideRight, { x: () => gap(), rotation: 5, scale: 0.86, opacity: 1, filter: 'blur(0px)' }, { x: () => gap() + away(), rotation: 14, scale: 0.8, opacity: 0, filter: 'blur(16px)', duration: 0.13, ease: 'power2.in' }, 0)
          .fromTo(body(sideLeft), { rotateY: 152 }, { rotateY: 232, duration: 0.13, ease: 'power2.in' }, 0)
          .fromTo(body(sideRight), { rotateY: -52 }, { rotateY: -128, duration: 0.13, ease: 'power2.in' }, 0);
      }
    });

    this.revertScenes = () => mm.revert();
  }

  ngOnDestroy() {
    this.revertScenes?.();
    this.removeDragListeners?.();
    if (this.selectedProject() && typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (this.selectedProject()) {
      if (event.key === 'Escape') {
        this.closeProjectDetails();
      }
      return; // Freeze carousel interactions when modal is open
    }
    if (this.showcase()) return; // the pinned index is driven by scrolling, not the arrow keys
    const target = event.target instanceof Element ? event.target : null;
    const typing = !!target?.closest('input, textarea, select, [contenteditable="true"]');
    if (typing || !this.isOnScreen() || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') {
      this.nextProject();
    } else if (event.key === 'ArrowLeft') {
      this.prevProject();
    }
  }

  /** Arrow keys only steer the carousel while the section fills a good part of the screen. */
  private isOnScreen(): boolean {
    const section = this.host.nativeElement.querySelector('section');
    if (!section) return false;
    const rect = section.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.6 && rect.bottom > window.innerHeight * 0.4;
  }

  onPointerDown(event: PointerEvent) {
    if (this.selectedProject()) return;
    if (event.button !== 0) return; // Only track left/primary clicks/taps

    const container = event.currentTarget as HTMLElement;
    if (container) {
      this.carouselWidth.set(container.clientWidth || 500);
    }

    this.isPointerDown = true;
    this.isDragging.set(false);
    this.dragOffset.set(0);
    this.startX = event.clientX;
    this.startY = event.clientY;

    // Listen to the window only for the length of a drag, not for every mouse move on the page.
    const move = (e: PointerEvent) => this.ngZone.run(() => this.handlePointerMove(e));
    const end = () => this.ngZone.run(() => this.handlePointerEnd());
    this.removeDragListeners?.();
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    });
    this.removeDragListeners = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      this.removeDragListeners = null;
    };
  }

  handlePointerMove(event: PointerEvent) {
    if (!this.isPointerDown) return;

    const deltaX = event.clientX - this.startX;

    if (!this.isDragging()) {
      const moveThreshold = 10;
      if (Math.abs(deltaX) > moveThreshold) {
        this.isDragging.set(true);
        this.hoveredCardIndex.set(null); // Clear hovered state when starting drag
      }
    }

    if (this.isDragging()) {
      this.dragOffset.set(deltaX);
    }
  }

  handlePointerEnd() {
    this.removeDragListeners?.();
    if (!this.isPointerDown) return;
    this.isPointerDown = false;

    const wasDragging = this.isDragging();
    if (wasDragging) {
      const offset = this.dragOffset();
      const len = this.projects.length;
      const threshold = Math.min(80, this.carouselWidth() * 0.15);

      let nextIndex = this.activeIndex();
      if (offset < -threshold) {
        // Dragged left: next slide
        nextIndex = (this.activeIndex() + 1) % len;
      } else if (offset > threshold) {
        // Dragged right: prev slide
        nextIndex = (this.activeIndex() - 1 + len) % len;
      }

      this.activeIndex.set(nextIndex);
      this.preventClick = true;
      setTimeout(() => {
        this.preventClick = false;
      }, 50);
    }

    this.isDragging.set(false);
    this.dragOffset.set(0);
  }

  containerTransform = computed(() => {
    if (!this.isHoveringContainer() || this.selectedProject() || this.isDragging()) return 'rotateX(0deg) rotateY(0deg)';

    // Parallax container tilt based on normalized mouse coordinates
    const rx = (this.mouseY() - 0.5) * -12; // -6 to 6 deg
    const ry = (this.mouseX() - 0.5) * 12; // -6 to 6 deg
    return `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });

  isActive(index: number) {
    if (this.hoveredCardIndex() !== null) {
      return this.hoveredCardIndex() === index;
    }
    return this.activeIndex() === index;
  }

  onCardClick(index: number) {
    if (this.preventClick) return;
    if (this.activeIndex() !== index) {
      this.activeIndex.set(index);
    } else {
      this.openProjectDetails(this.projects[index]);
    }
  }

  onCardHover(index: number) {
    if (this.selectedProject()) return;
    this.hoveredCardIndex.set(index);
  }

  nextProject() {
    if (this.selectedProject()) return;
    const len = this.projects.length;
    this.activeIndex.update((idx) => (idx + 1) % len);
  }

  prevProject() {
    if (this.selectedProject()) return;
    const len = this.projects.length;
    this.activeIndex.update((idx) => (idx - 1 + len) % len);
  }

  getCardStyle(index: number) {
    const active = this.fractionalActiveIndex();
    const len = this.projects.length;

    // Circular difference math: wraps values correctly to always map elements in symmetric [-2, 2] range
    let diff = index - active;
    const half = len / 2;
    while (diff > half) diff -= len;
    while (diff < -half) diff += len;

    const isHovering = this.isHoveringContainer() && !this.selectedProject();
    const hoveredCard = this.selectedProject() ? null : this.hoveredCardIndex();

    // Base 3D transform layers
    let translateX = diff * 80; // Overlapping horizontal position
    let rotateY = diff * -12; // Inward curved 3D rotation
    
    const absDiff = Math.abs(diff);
    let translateZ = 0;
    let scale = 1;
    let opacity = 1;

    if (isHovering) {
      translateX = diff * 96; // Spread card widths further apart for complete text scan
      rotateY = diff * -15; // Deeper rotation
      
      if (absDiff < 1) {
        translateZ = 50 - absDiff * 200; // Interpolate 50 to -150
        scale = 1.03 - absDiff * 0.22; // Interpolate 1.03 to 0.81
        opacity = 1 - absDiff * 0.60; // Interpolate 1 to 0.40
      } else {
        translateZ = absDiff * -150; // Pushed further in back
        scale = 0.85 - absDiff * 0.04; // Focused size vs side layers
        opacity = 0.55 - absDiff * 0.15; // Side elements are slightly more dimmed
      }
    } else {
      if (absDiff < 1) {
        translateZ = -absDiff * 120; // Interpolate 0 to -120
        scale = 1.0 - absDiff * 0.19; // Interpolate 1 to 0.81
        opacity = 1 - absDiff * 0.25; // Interpolate 1 to 0.75
      } else {
        translateZ = absDiff * -120;
        scale = 0.85 - absDiff * 0.04;
        opacity = 1 - absDiff * 0.25;
      }
    }

    let zIndex = Math.round(30 - absDiff);

    // Active glow intensification for the hovered card specifically
    if (hoveredCard === index) {
      translateZ += 12;
      scale += 0.01;
      opacity = 1;
      zIndex = 50; // Pop hovered card to the very front
    }

    let transitionStyle = '';
    if (this.isDragging()) {
      transitionStyle = 'transition: none !important;';
    }

    return `
      transform: translateX(calc(-50% + ${translateX}%)) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale});
      opacity: ${opacity};
      z-index: ${zIndex};
      ${transitionStyle}
    `;
  }

  onMouseMove(event: MouseEvent) {
    if (this.selectedProject() || this.isDragging()) return;
    const container = event.currentTarget as HTMLElement;
    const rect = container.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    this.mouseX.set(x);
    this.mouseY.set(y);
  }

  onMouseLeave() {
    if (this.isDragging()) return;
    this.isHoveringContainer.set(false);
    this.hoveredCardIndex.set(null);
    this.mouseX.set(0.5);
    this.mouseY.set(0.5);
  }

  openProjectDetails(project: Project) {
    this.returnFocusTo = typeof document !== 'undefined' ? (document.activeElement as HTMLElement) : null;
    this.selectedProject.set(project);
    this.motion.lock();
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
      setTimeout(() => this.dialogClose()?.nativeElement.focus());
    }
  }

  closeProjectDetails() {
    this.selectedProject.set(null);
    this.motion.unlock();
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
      this.returnFocusTo?.focus();
      this.returnFocusTo = null;
    }
  }

  /** Keep Tab inside the open dialog. */
  trapFocus(event: KeyboardEvent) {
    if (event.key !== 'Tab') return;
    const dialog = event.currentTarget as HTMLElement;
    const focusable = dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  openLink(url: string) {
    if (typeof window !== 'undefined' && url && url !== '#') {
      window.open(url, '_blank', 'noopener');
    }
  }
}
