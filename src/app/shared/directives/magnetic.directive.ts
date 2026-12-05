import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit, inject } from '@angular/core';

@Directive({
  selector: '[appMagnetic]',
  standalone: true
})
export class MagneticDirective implements OnInit, OnDestroy {
  @Input() appMagnetic = 0.3; // Strength factor

  private el = inject(ElementRef<HTMLElement>);
  private ngZone = inject(NgZone);
  private cleanup: (() => void) | null = null;

  ngOnInit() {
    if (typeof window === 'undefined') return;
    // Only for a real mouse, and never when the visitor asked for less motion.
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const node: HTMLElement = this.el.nativeElement;
    const onMove = (e: MouseEvent) => {
      const rect = node.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      node.style.transform = `translate(${x * this.appMagnetic}px, ${y * this.appMagnetic}px)`;
    };
    const onLeave = () => (node.style.transform = 'translate(0px, 0px)');

    // Pure visual effect: keep it outside Angular so mouse moves don't run change detection.
    this.ngZone.runOutsideAngular(() => {
      node.addEventListener('mousemove', onMove);
      node.addEventListener('mouseleave', onLeave);
    });
    this.cleanup = () => {
      node.removeEventListener('mousemove', onMove);
      node.removeEventListener('mouseleave', onLeave);
    };
  }

  ngOnDestroy() {
    this.cleanup?.();
  }
}
