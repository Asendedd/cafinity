import { AfterViewInit, Component, DOCUMENT, OnDestroy, inject, signal } from '@angular/core';

export const SPLASH_MIN_VISIBLE_MS = 2000;
export const SPLASH_FADE_DURATION_MS = 250;

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements AfterViewInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly view = this.document.defaultView;
  private readonly animationFrameIds: number[] = [];
  private splashTimeoutId: number | null = null;
  private fadeTimeoutId: number | null = null;

  readonly splashVisible = signal(true);
  readonly splashLeaving = signal(false);

  ngAfterViewInit(): void {
    if (!this.view) {
      this.splashVisible.set(false);
      return;
    }

    // Start the visible duration only after the splash has had a frame to paint.
    // On slow devices the old ngOnInit timer could expire before the first paint.
    const firstFrame = this.view.requestAnimationFrame(() => {
      const secondFrame = this.view!.requestAnimationFrame(() => {
        this.splashTimeoutId = this.view!.setTimeout(
          () => this.beginSplashExit(),
          SPLASH_MIN_VISIBLE_MS
        );
      });
      this.animationFrameIds.push(secondFrame);
    });
    this.animationFrameIds.push(firstFrame);
  }

  private beginSplashExit(): void {
    if (!this.view || this.splashLeaving()) {
      return;
    }

    this.splashLeaving.set(true);
    this.fadeTimeoutId = this.view.setTimeout(() => {
      this.splashVisible.set(false);
      this.splashLeaving.set(false);
      this.fadeTimeoutId = null;
    }, SPLASH_FADE_DURATION_MS);
  }

  ngOnDestroy(): void {
    if (!this.view) {
      return;
    }

    this.animationFrameIds.forEach((id) => this.view!.cancelAnimationFrame(id));
    if (this.splashTimeoutId !== null) {
      this.view.clearTimeout(this.splashTimeoutId);
    }
    if (this.fadeTimeoutId !== null) {
      this.view.clearTimeout(this.fadeTimeoutId);
    }
  }
}
