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

  tagsData: any[] = [
    {name: 'Tag1', id: 1},
    {name: 'Tag2', id: 2},
    {name: 'Tag3', id: 3},
    {name: 'Tag4', id: 4},
    {name: 'Tag5', id: 5},
    {name: 'Tag6', id: 6},
    {name: 'Tag7', id: 7},
    {name: 'Tag8', id: 8},
    {name: 'Tag9', id: 9},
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
}
