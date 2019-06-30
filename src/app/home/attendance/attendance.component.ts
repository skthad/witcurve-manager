import {Component, Input, OnChanges, OnInit, SimpleChanges} from '@angular/core';

@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.scss']
})
export class AttendanceComponent implements OnInit, OnChanges {

  @Input() userType;
  @Input() classStandard;
  @Input() classAttendance;
  @Input() attendanceMap;

  attendanceSize;
  adminStaff = false;

  attendanceChart = {
    data: [],
    columnNames: ['Field', 'Value'],
    options:  {colors : ['#fa9055', '#ff5351', '#3664e3'], backgroundColor: 'white', legend: 'none',
      chartArea: {width: '90%', height: '90%'}, enableInteractivity: false, pieSliceText: 'none',
      reverseCategories: true}
  };

  staffData;
  staffOptions = {colors: ['#fa6513', '#fa9055', '#ff5351', '#3664e3'], backgroundColor: 'white', legend: 'none',
    chartArea: {width: '90%', height: '90%'}, enableInteractivity: false, pieSliceText: 'none',
    reverseCategories: true};

  constructor() { }

  ngOnInit() {
    this.setData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.setData();
  }

  setData () {
    this.attendanceSize = Object.keys(this.attendanceMap).length;

    if (this.userType === 'CLASS_TEACHER') {
      if (this.classAttendance) {

        this.attendanceChart['data'] = [
          ['Present', this.classAttendance.PRESENT],
          ['Absent', this.classAttendance.ABSENT],
          ['Half Day', this.classAttendance.HALF_DAY],
        ];
      }
    } else if (this.userType === 'ADMIN') {
      if (this.staffAttendance) {
        this.staffData = [
          ['Present', this.staffAttendance.PRESENT],
          ['Absent', this.staffAttendance.ABSENT],
          ['Grace', this.staffAttendance.GRACE],
          ['Late', this.staffAttendance.LATE],
        ];
      }
      if (this.studentAttendance) {
        this.attendanceChart['data'] = [
          ['Present', this.studentAttendance.PRESENT],
          ['Absent', this.studentAttendance.ABSENT],
          ['Half Day', this.studentAttendance.HALF_DAY],
        ];
      }
    }
  }

  get staffAttendance() {
    return this.attendanceMap['staff'];
  }

  get studentAttendance() {
    return this.attendanceMap['student'];
  }

  getIsLastAndOdd(i) {
    return (this.attendanceSize % 2) === 1 && this.attendanceSize === (i + 1);
  }
}
