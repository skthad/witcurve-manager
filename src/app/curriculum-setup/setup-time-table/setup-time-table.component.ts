import {Component, OnInit} from '@angular/core';

@Component({
  selector: 'app-setup-timetable',
  templateUrl: './setup-time-table.component.html',
  styleUrls: ['./setup-time-table.component.scss']
})
export class SetupTimeTableComponent implements OnInit {
  sectionList = [
    '1A', '1B', '2A', '2B', '2C'
  ];
  Arr = Array;
  breaksCount = 1;

  sections = [];

  constructor() {}

  ngOnInit() {}

  addBreak() {
    this.breaksCount++;
  }
}
