import { Component, OnInit } from '@angular/core';
import {StaffService} from '../../_service/staff.service';
import * as moment from 'moment';

@Component({
  selector: 'app-staff-attendance',
  templateUrl: './staff-attendance.component.html',
  styleUrls: ['./staff-attendance.component.scss']
})
export class StaffAttendanceComponent implements OnInit {
  selectedDate = new Date();
  maxDate = new Date();
  rawAttendance;
  formattedAL;
  dateHeader = [];

  constructor(private staffService: StaffService) { }

  ngOnInit() {
    this.staffService.getAttendanceForSchoolInfo(this.selectedDate).subscribe(attList => {
      this.rawAttendance = attList;
      this.formatAttendanceData();
    });

    this.setHeader();
  }

  fetchFresh() {
    this.staffService.getAttendanceForSchoolInfo(this.selectedDate).subscribe(attList => {
      this.rawAttendance = attList;
      this.formatAttendanceData();
    });

    this.setHeader();
  }

  formatAttendanceData() {
    this.formattedAL = [[]];
    let empId = this.rawAttendance[0].staffId;
    let index = 0;
    for (const ap of this.rawAttendance) {
      if (empId === ap.staffId) {
        this.formattedAL[index].push(ap);
      } else {
        index++
        empId = ap.staffId;
        this.formattedAL.push([ap]);
      }
    }
    console.log(this.formattedAL);
  }

  setHeader() {
    this.dateHeader = [];
    for (let i = 0; i <= 14; i++) {
      this.dateHeader.push({
        match: moment(this.selectedDate).subtract(i, 'days').format('YYYY-MM-DD'),
        display: moment(this.selectedDate).subtract(i, 'days').format('Do MMM')
      });
    }
    console.log(this.dateHeader);
  }

  findAttForDate(d, i) {
    for (const dp of this.formattedAL[i]) {
      if (d.match === dp.date) {
        return dp.attendanceType;
      }
    }

    return '';
  }

}
