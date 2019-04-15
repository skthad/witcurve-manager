import { Component, OnInit } from '@angular/core';
import {chart, lineCharts, pieCharts} from './dummy-chart-data';

@Component({
  selector: 'app-staff-attendance',
  templateUrl: './staff-attendance.component.html',
  styleUrls: ['./staff-attendance.component.scss']
})
export class StaffAttendanceComponent implements OnInit {

  constructor() {
  }

  chart = chart;

  pieCharts = pieCharts.reverse();
  lineCharts = lineCharts;

  ngOnInit() {
  }

  selectPie(month, event) {
/*    const scrollTo = document.getElementById(month).offsetTop - 64;
    window.scrollTo({ top: scrollTo, behavior: 'smooth' });*/
  }

}
