import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';

import { DataService, StudySpot } from '../data.service';
import { Tab2PageModule } from './tab2.module';
import { Tab2Page } from './tab2.page';

describe('Tab2Page', () => {
  let component: Tab2Page;
  let fixture: ComponentFixture<Tab2Page>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Tab2PageModule, RouterModule.forRoot([])]
    }).compileComponents();

    fixture = TestBed.createComponent(Tab2Page);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders Peta, Edit, and Hapus actions after loading stored spots', async () => {
    const storedSpot: StudySpot = {
      key: 'spot-1',
      name: 'Spot Tersimpan',
      category: 'Kafe',
      status: 'Buka',
      address: 'Yogyakarta',
      notes: 'WiFi kencang',
      coordinates: '-7.771200, 110.387500',
    };
    const dataService = TestBed.inject(DataService);
    vi.spyOn(dataService, 'getAllSpots').mockResolvedValue({
      spots: [storedSpot],
      usingDemo: false,
    });
    await component.loadSpots();
    fixture.detectChanges();

    const actionLabels = Array.from<HTMLButtonElement>(
      fixture.nativeElement.querySelectorAll('.spot-actions ion-button')
    ).map((button) => button.textContent?.trim().toLowerCase());
    expect(actionLabels).toEqual(['peta', 'edit', 'hapus']);
  });
});
