import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MandatoryCoursesDialogComponent } from './mandatory-courses-dialog.component';

describe('MandatoryCoursesDialogComponent', () => {
  let component: MandatoryCoursesDialogComponent;
  let fixture: ComponentFixture<MandatoryCoursesDialogComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MandatoryCoursesDialogComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MandatoryCoursesDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
