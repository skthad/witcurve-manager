import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffLeaveApplicationComponent } from './staff-leave-application.component';

describe('StaffLeaveApplicationComponent', () => {
  let component: StaffLeaveApplicationComponent;
  let fixture: ComponentFixture<StaffLeaveApplicationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StaffLeaveApplicationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StaffLeaveApplicationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
