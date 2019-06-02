import { Component, OnInit } from '@angular/core';
import {displayedColumns, ELEMENT_DATA, lineCharts, pieCharts} from './dummy-chart-data';

@Component({
  selector: 'app-staff-attendance',
  templateUrl: './staff-attendance.component.html',
  styleUrls: ['./staff-attendance.component.scss']
})
export class StaffAttendanceComponent implements OnInit {

  hide = true;

  pieCharts = pieCharts.reverse();
  lineCharts = [];

  dataSource = ELEMENT_DATA;
  displayedColumns = displayedColumns;

  constructor() {
  }

  ngOnInit() {
    this.displayAttendanceChart();
  }

  selectPie(month, event) {
  }

  displayAttendanceChart() {
    const chartData = this.createAttendanceData();
    // tslint:disable-next-line:no-shadowed-variable
    for (const chart of lineCharts) {
      chart.data = chartData;
      this.lineCharts.push(chart);
    }
  }

  createAttendanceData() {
    const size = 100;
    const dataList = [];
    for (let i = 1; i <= 30; i++) {
      let remaining = size;
      const present = Math.floor(Math.random() * 15) + 80;
      remaining -= present;
      const late = Math.floor(Math.random() * remaining) + 1;
      const absent = remaining - late;
      const date = i + '/4/2019';
      const tooltipHtml = this.createTooltipHtml(date, absent, late, present);
      const data = [(i === 1 || i === 30) ? date : '',  present, tooltipHtml, late, tooltipHtml, absent, tooltipHtml];
      dataList.push(data);
    }

    return dataList;
  }

  createTooltipHtml(date, absent, late, present) {
    return '<span>' + date + '<br><br>Present: ' + present
      + '<br>Absent: ' + absent + '<br>Late: ' + late + '</span>';
  }

}
