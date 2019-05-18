import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrackTargetComponent } from './track-target.component';

describe('TrackTargetComponent', () => {
  let component: TrackTargetComponent;
  let fixture: ComponentFixture<TrackTargetComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrackTargetComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrackTargetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
