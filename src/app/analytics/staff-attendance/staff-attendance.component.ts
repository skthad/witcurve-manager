import { Component, OnInit } from '@angular/core';
import {chart, pieCharts} from './dummy-chart-data';

@Component({
  selector: 'app-staff-attendance',
  templateUrl: './staff-attendance.component.html',
  styleUrls: ['./staff-attendance.component.scss']
})
export class StaffAttendanceComponent implements OnInit {

  constructor() { }

  chart = chart;

  monthlyPieChart = pieCharts.reverse();

  ngOnInit() {
  }

  select(event) {
    console.log(event);
  }

}
