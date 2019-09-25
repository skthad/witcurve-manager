import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AttributePreviewDialogComponent } from './attribute-preview-dialog.component';

describe('AttributePreviewDialogComponent', () => {
  let component: AttributePreviewDialogComponent;
  let fixture: ComponentFixture<AttributePreviewDialogComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AttributePreviewDialogComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AttributePreviewDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
