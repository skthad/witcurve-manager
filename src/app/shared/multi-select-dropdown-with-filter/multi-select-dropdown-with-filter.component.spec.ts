import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiSelectDropdownWithFilterComponent } from './multi-select-dropdown-with-filter.component';

describe('MultiSelectDropdownWithFilterComponent', () => {
  let component: MultiSelectDropdownWithFilterComponent;
  let fixture: ComponentFixture<MultiSelectDropdownWithFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MultiSelectDropdownWithFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiSelectDropdownWithFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
