import { Component, OnInit } from '@angular/core';
import {chart1} from '../staff-attendance/dummy-chart-data';

@Component({
  selector: 'app-student-performance',
  templateUrl: './student-performance.component.html',
  styleUrls: ['./student-performance.component.scss']
})
export class StudentPerformanceComponent implements OnInit {

  constructor() { }

  chart1 = chart1;

  ngOnInit() {
  }

}
