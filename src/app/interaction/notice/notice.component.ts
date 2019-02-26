import {Component} from '@angular/core';
import {notices} from './notice-data';

@Component({
  selector: 'app-notice',
  templateUrl: './notice.component.html',
  styleUrls: ['./notice.scss']
})
export class NoticeComponent {
  noticeData = notices;
  selectedStartDate = new Date();
  selectedEndDate = new Date();
  maxDate = new Date();
  selectedClasses = [];
  selectedSections = [];
  tagsData: any[] = [
    {label: 'Tag1', id: '1'},
    {label: 'Tag2', id: '2'},
    {label: 'Tag3', id: '3'},
    {label: 'Tag4', id: '4'},
    {label: 'Tag5', id: '5'},
    {label: 'Tag6', id: '6'},
    {label: 'Tag7', id: '7'},
    {label: 'Tag8', id: '8'},
    {label: 'Tag9', id: '9'},
  ];
  tagsLabel='name';
  tagsValueBy='id';
  constructor() {}

  changeDate(dateType) {
    console.log(dateType);
  }

  tagsChanged($event) {
    console.log($event);
  }

  filterChanged(type, $event) {
    this[type] = $event;
  }
}
