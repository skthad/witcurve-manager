import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ComposeLeaveApplicationComponent } from './compose-leave-application.component';

describe('ComposeLeaveApplicationComponent', () => {
  let component: ComposeLeaveApplicationComponent;
  let fixture: ComponentFixture<ComposeLeaveApplicationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ComposeLeaveApplicationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ComposeLeaveApplicationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
