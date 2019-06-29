import {Component, Input, OnChanges, OnInit, SimpleChanges} from '@angular/core';

@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.scss']
})
export class AttendanceComponent implements OnInit, OnChanges {

  @Input() classStandard;
  @Input() classAttendance;
  @Input() attendanceMap;

  attendanceChart = {
    data: [],
    columnNames: ['Field', 'Value'],
    options:  {colors : ['#fa9055', '#ff5351', '#3664e3'], backgroundColor: 'white', legend: 'none',
      chartArea: {width: '90%', height: '90%'}, enableInteractivity: false, pieSliceText: 'none',
      reverseCategories: true}
  };

  constructor() { }

  ngOnInit() {
    this.setChartData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.setChartData();
  }

  setChartData () {
    if (this.classAttendance) {
      this.attendanceChart['data'] = [
        ['Present', this.classAttendance.PRESENT],
        ['Absent', this.classAttendance.ABSENT],
        ['Half Day', this.classAttendance.HALF_DAY],
      ];
    }
  }
}
