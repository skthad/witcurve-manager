import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminViewForStaffInappComponent } from './admin-view-for-staff-inapp.component';

describe('AdminViewForStaffInappComponent', () => {
  let component: AdminViewForStaffInappComponent;
  let fixture: ComponentFixture<AdminViewForStaffInappComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdminViewForStaffInappComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminViewForStaffInappComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
