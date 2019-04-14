import { Component, OnInit } from '@angular/core';
import {sectionAndClassChart, sectionChart, classChart, chart} from './dummy-chart-data';

@Component({
  selector: 'app-student-performance',
  templateUrl: './student-performance.component.html',
  styleUrls: ['./student-performance.component.scss']
})
export class StudentPerformanceComponent implements OnInit {

  constructor() { }

  chart = sectionAndClassChart;
  studentName = 'Vishal Gidwani';
  section = true;
  class = true;

  ngOnInit() {
  }

  updateChart() {
    if (this.section && this.class) {
      this.chart = sectionAndClassChart;
    } else if (this.section) {
      this.chart = sectionChart;
    } else if (this.class) {
      this.chart = classChart;
    } else {
      this.chart = chart;
    }
  }

}
