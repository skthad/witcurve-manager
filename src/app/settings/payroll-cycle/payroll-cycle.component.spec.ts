import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PayrollCycleComponent } from './payroll-cycle.component';

describe('PayrollCycleComponent', () => {
  let component: PayrollCycleComponent;
  let fixture: ComponentFixture<PayrollCycleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PayrollCycleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PayrollCycleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
