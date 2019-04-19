import { Component, OnInit } from '@angular/core';
import {sectionAndClassChart, sectionChart, classChart, chart, chartWithAverageLine} from './dummy-chart-data';

@Component({
  selector: 'app-student-performance',
  templateUrl: './student-performance.component.html',
  styleUrls: ['./student-performance.component.scss']
})
export class StudentPerformanceComponent implements OnInit {

  constructor() { }

  charts = [sectionAndClassChart, chartWithAverageLine];
  studentName = 'Vishal Gidwani';
  section = true;
  class = true;

  ngOnInit() {
  }

  updateChart() {
    if (this.section && this.class) {
      this.charts[0] = sectionAndClassChart;
    } else if (this.section) {
      this.charts[0] = sectionChart;
    } else if (this.class) {
      this.charts[0] = classChart;
    } else {
      this.charts[0] = chart;
    }
  }

}
