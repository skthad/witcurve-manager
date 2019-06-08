import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffInAppMessagesComponent } from './staff-in-app-messages.component';

describe('StaffInAppMessagesComponent', () => {
  let component: StaffInAppMessagesComponent;
  let fixture: ComponentFixture<StaffInAppMessagesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StaffInAppMessagesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StaffInAppMessagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
