import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminStaffTimeTableComponent } from './admin-staff-time-table.component';

describe('AdminStaffTimeTableComponent', () => {
  let component: AdminStaffTimeTableComponent;
  let fixture: ComponentFixture<AdminStaffTimeTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdminStaffTimeTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminStaffTimeTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
