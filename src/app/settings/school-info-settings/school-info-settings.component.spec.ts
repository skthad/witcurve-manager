import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SchoolInfoSettingsComponent } from './school-info-settings.component';

describe('SchoolInfoSettingsComponent', () => {
  let component: SchoolInfoSettingsComponent;
  let fixture: ComponentFixture<SchoolInfoSettingsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SchoolInfoSettingsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SchoolInfoSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
