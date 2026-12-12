import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { ButtonComponent } from './shared/components/button/button.component';

// jsdom has no IntersectionObserver; the reveal directive and the carousel need one.
class NoopIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
(globalThis as any).IntersectionObserver ??= NoopIntersectionObserver;
(globalThis as any).matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the name in the hero heading without a loading screen', async () => {
    const fixture = TestBed.createComponent(App);
    // The page sits in an @if (the not-found switch), so it needs a change-detection pass.
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Youssef Ezzat');
  });
});

@Component({
  imports: [ButtonComponent],
  template: `<app-button (click)="clicks = clicks + 1">Go</app-button>`,
})
class ButtonHost {
  clicks = 0;
}

describe('ButtonComponent', () => {
  it('runs the click handler once per click', async () => {
    await TestBed.configureTestingModule({ imports: [ButtonHost] }).compileComponents();
    const fixture = TestBed.createComponent(ButtonHost);
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();
    expect(fixture.componentInstance.clicks).toBe(1);
  });
});
