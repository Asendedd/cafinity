import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SplashscreenComponent } from './splashscreen.component';

describe('SplashscreenComponent', () => {
  let fixture: ComponentFixture<SplashscreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SplashscreenComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SplashscreenComponent);
    fixture.detectChanges();
  });

  it('renders the Cafinity splash content', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Cafinity');
    expect(text).toContain('Peta Kafe & Spot Nugas Yogyakarta');
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeTruthy();
  });
});
