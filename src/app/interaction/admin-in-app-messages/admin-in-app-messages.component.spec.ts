import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminInAppMessagesComponent } from './admin-in-app-messages.component';

describe('AdminInAppMessagesComponent', () => {
  let component: AdminInAppMessagesComponent;
  let fixture: ComponentFixture<AdminInAppMessagesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdminInAppMessagesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminInAppMessagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
