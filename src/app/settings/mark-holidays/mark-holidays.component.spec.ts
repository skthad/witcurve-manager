import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MarkHolidaysComponent } from './mark-holidays.component';

describe('MarkHolidaysComponent', () => {
  let component: MarkHolidaysComponent;
  let fixture: ComponentFixture<MarkHolidaysComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MarkHolidaysComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MarkHolidaysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
