import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ComposeInAmComponent } from './compose-in-am.component';

describe('ComposeInAmComponent', () => {
  let component: ComposeInAmComponent;
  let fixture: ComponentFixture<ComposeInAmComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ComposeInAmComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ComposeInAmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
