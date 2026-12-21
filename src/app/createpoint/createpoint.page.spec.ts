import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';

import { CreatepointPageModule } from './createpoint.module';
import { CreatepointPage } from './createpoint.page';

describe('CreatepointPage', () => {
  let component: CreatepointPage;
  let fixture: ComponentFixture<CreatepointPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreatepointPageModule, RouterModule.forRoot([])]
    }).compileComponents();

    fixture = TestBed.createComponent(CreatepointPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
