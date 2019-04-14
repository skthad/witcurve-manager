import { Component, OnInit } from '@angular/core';
import {chart1} from './dummy-chart-data';

@Component({
  selector: 'app-staff-attendance',
  templateUrl: './staff-attendance.component.html',
  styleUrls: ['./staff-attendance.component.scss']
})
export class StaffAttendanceComponent implements OnInit {

  constructor() { }

  chart1 = chart1;

  ngOnInit() {
  }

}
