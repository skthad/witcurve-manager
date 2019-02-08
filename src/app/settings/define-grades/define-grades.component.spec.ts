import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DefineGradesComponent } from './define-grades.component';

describe('DefineGradesComponent', () => {
  let component: DefineGradesComponent;
  let fixture: ComponentFixture<DefineGradesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DefineGradesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DefineGradesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
