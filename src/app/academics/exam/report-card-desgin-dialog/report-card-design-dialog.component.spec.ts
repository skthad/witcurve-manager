import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportCardDesignDialogComponent } from './report-card-design-dialog.component';

describe('ReportCardDesignDialogComponent', () => {
  let component: ReportCardDesignDialogComponent;
  let fixture: ComponentFixture<ReportCardDesignDialogComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReportCardDesignDialogComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportCardDesignDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
