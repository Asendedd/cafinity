import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';

import { EditpointPageModule } from './editpoint.module';
import { EditpointPage } from './editpoint.page';

describe('EditpointPage', () => {
  let component: EditpointPage;
  let fixture: ComponentFixture<EditpointPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditpointPageModule, RouterModule.forRoot([])]
    }).compileComponents();

    fixture = TestBed.createComponent(EditpointPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
