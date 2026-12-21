import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AppComponent,
  SPLASH_FADE_DURATION_MS,
  SPLASH_MIN_VISIBLE_MS,
} from './app.component';
import { SplashscreenComponent } from './splashscreen/splashscreen.component';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let pendingFrames: FrameRequestCallback[];

  beforeEach(async () => {
    pendingFrames = [];
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      pendingFrames.push(callback);
      return pendingFrames.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    await TestBed.configureTestingModule({
      declarations: [AppComponent, SplashscreenComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  function runNextFrame(): void {
    const callbacks = pendingFrames.splice(0);
    callbacks.forEach((callback) => callback(performance.now()));
    fixture.detectChanges();
  }

  it('shows the splash before the routed page', () => {
    fixture.detectChanges();

    expect(fixture.componentInstance.splashVisible()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Cafinity');
    expect(fixture.nativeElement.querySelector('app-splashscreen')).toBeTruthy();
  });

  it('starts the visible duration after paint and then fades the splash out', () => {
    fixture.detectChanges();

    // The timer must not start until two frames have passed: one request for
    // the initial paint and one callback after that paint is on screen.
    vi.advanceTimersByTime(5000);
    expect(fixture.componentInstance.splashVisible()).toBe(true);

    runNextFrame();
    vi.advanceTimersByTime(5000);
    expect(fixture.componentInstance.splashVisible()).toBe(true);

    runNextFrame();
    vi.advanceTimersByTime(SPLASH_MIN_VISIBLE_MS - 1);
    expect(fixture.componentInstance.splashVisible()).toBe(true);
    expect(fixture.componentInstance.splashLeaving()).toBe(false);

    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(fixture.componentInstance.splashLeaving()).toBe(true);
    expect(fixture.nativeElement.querySelector('app-splashscreen').classList)
      .toContain('splash-leave');

    vi.advanceTimersByTime(SPLASH_FADE_DURATION_MS - 1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-splashscreen')).toBeTruthy();

    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(fixture.componentInstance.splashVisible()).toBe(false);
    expect(fixture.nativeElement.querySelector('app-splashscreen')).toBeNull();
  });
});
