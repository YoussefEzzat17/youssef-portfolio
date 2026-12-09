import { Directive, ElementRef, HostBinding, Input, OnDestroy, OnInit, inject } from '@angular/core';

@Directive({
  selector: '[appReveal]',
  standalone: true
})
export class RevealDirective implements OnInit, OnDestroy {
  @Input() delay = 0;
  @Input() direction: 'up' | 'down' | 'left' | 'right' = 'up';

  @HostBinding('class.reveal') baseClass = true;
  @HostBinding('class.active') isActive = false;
  @HostBinding('attr.data-reveal') get revealDirection() {
    return this.direction;
  }
  @HostBinding('style.transition-delay') get transitionDelay() {
    return `${this.delay}ms`;
  }

  private el = inject(ElementRef<HTMLElement>);
  private observer?: IntersectionObserver;

  ngOnInit() {
    // Without IntersectionObserver (old browsers, tests) the content must still show.
    if (typeof IntersectionObserver === 'undefined') {
      this.isActive = true;
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          this.isActive = true;
          this.observer?.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    this.observer.observe(this.el.nativeElement);
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }
}
