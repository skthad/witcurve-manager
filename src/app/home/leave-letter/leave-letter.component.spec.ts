import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LeaveLetterComponent } from './leave-letter.component';

describe('LeaveLetterComponent', () => {
  let component: LeaveLetterComponent;
  let fixture: ComponentFixture<LeaveLetterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LeaveLetterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LeaveLetterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
