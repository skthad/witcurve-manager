import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from '../../_service/auth.service';
import { StaffService } from '../../_service/staff.service';
import { MessageService } from '../../_service/message.service';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.scss']
})
export class FiltersComponent implements OnInit {
  selectedStartDate = new Date();
  selectedEndDate = new Date();
  minDate = new Date();
  maxDate = new Date();

  tagsData: any[] = [
    {label: 'Tag1', id: '1'}, //this is to show as example
  ];

  selectedClasses = [];
  selectedSections = [];

  selectedFilters = {};

  constructor() {}

  ngOnInit() {
    this.initialSetup();
  }

  initialSetup() {
    this.selectedClasses = [];
    this.selectedSections = [];
    this.selectedStartDate = this.minDate;
    this.selectedEndDate = this.maxDate;
    this.selectedFilters = {
      filterStartDate: this.selectedStartDate,
      filterEndDate: this.selectedEndDate,
    }
  }

  changeDate(dateType) {
    this.selectedFilters[`filter${dateType}`] = this[`selected${dateType}`];
  }

  tagsChanged($event) {
    // console.log($event);
    this.selectedFilters['tags'] = $event;
  }

  classOrSectionChanged(type, $event) {
    this[type] = $event;
    console.log($event);
    // if (type === 'selectedSections') {
    //   this.selectedFilters['classSection'] = $event;
    // }
  }
}
