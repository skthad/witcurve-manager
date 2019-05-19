import { AfterViewInit, Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild, Input, OnChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReplaySubject, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { MatSelect } from '@angular/material';

interface Option {
  value: string;
  label: string;
};

@Component({
  selector: 'app-multi-select-dropdown-with-filter',
  templateUrl: './multi-select-dropdown-with-filter.component.html',
  styleUrls: ['./multi-select-dropdown-with-filter.component.scss']
})
export class MultiSelectDropdownWithFilterComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  @Input() placeholder = 'select';
  @Input() searchPlaceHolder = 'Find ...';
  @Output() selectionChanged = new EventEmitter();

  /** list of options */
  @Input() protected options = [];

  @Input() protected initialSelectedOptions = [];

  /** control for the selected option for multi-selection */
  public optionMultiCtrl: FormControl = new FormControl();

  /** control for the MatSelect filter keyword multi-selection */
  public optionMultiFilterCtrl: FormControl = new FormControl();

  /** list of options filtered by search keyword */
  public filteredOptionsMulti: ReplaySubject<Option[]> = new ReplaySubject<Option[]>(1);

  @ViewChild('multiSelect') multiSelect: MatSelect;

  /** Subject that emits when the component has been destroyed. */
  protected _onDestroy = new Subject<void>();


  constructor() { }

  ngOnInit() {
    // load the initial option list
    this.filteredOptionsMulti.next(this.options.slice());

    if (this.initialSelectedOptions.length > 0) {
      this.optionMultiCtrl.setValue(this.initialSelectedOptions);
    }

    // listen for search field value changes
    this.optionMultiFilterCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe(() => {
        this.filterOptionsMulti();
      });

  }

  ngAfterViewInit() {
    this.setInitialValue();
  }

  ngOnChanges(changes: any) {
    if (changes.options && changes.options.currentValue) {
      this.filteredOptionsMulti.next(changes.options.currentValue.slice());
      this.setInitialValue();
    }
  }

  ngOnDestroy() {
    this._onDestroy.next();
    this._onDestroy.complete();
  }

  /**
   * Sets the initial value after the filteredBanks are loaded initially
   */
  protected setInitialValue() {
    this.filteredOptionsMulti
      .pipe(take(1), takeUntil(this._onDestroy))
      .subscribe(() => {
        // setting the compareWith property to a comparison function
        // triggers initializing the selection according to the initial value of
        // the form control (i.e. _initializeSelection())
        // this needs to be done after the filteredBanks are loaded initially
        // and after the mat-option elements are available
        this.multiSelect.compareWith = (a, b) => a && b && a.id === b.id;
      });
  }

  protected filterOptionsMulti() {
    if (!this.options) {
      return;
    }
    // get the search keyword
    let search = this.optionMultiFilterCtrl.value;
    if (!search) {
      this.filteredOptionsMulti.next(this.options.slice());
      return;
    } else {
      search = search.toLowerCase();
    }
    // filter the options
    this.filteredOptionsMulti.next(
      this.options.filter(option => option.label.toLowerCase().indexOf(search) > -1)
    );
  }

  changed($event) {
    const {value} = $event;
    this.selectionChanged.emit(value);
  }

}
