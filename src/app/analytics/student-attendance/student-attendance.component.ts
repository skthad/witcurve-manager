import { Component, OnInit } from '@angular/core';
import {classChart} from './dummy-chart-data';

@Component({
  selector: 'app-student-attendance',
  templateUrl: './student-attendance.component.html',
  styleUrls: ['./student-attendance.component.scss']
})
export class StudentAttendanceComponent implements OnInit {

  hide = true;
  chart = classChart;

  constructor() { }

  ngOnInit() {
  }

}
