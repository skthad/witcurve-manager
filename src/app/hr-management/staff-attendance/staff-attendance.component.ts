import { Component, OnInit } from '@angular/core';
import {StaffService} from '../../_service/staff.service';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {AuthoritiesService} from '../../_service/authorities.service';

@Component({
  selector: 'app-staff-attendance',
  templateUrl: './staff-attendance.component.html',
  styleUrls: ['./staff-attendance.component.scss']
})
export class StaffAttendanceComponent implements OnInit {
  selectedDate = new Date();
  maxDate = new Date();
  rawAttendance;
  prevAttendance;
  dateHeader = [];
  keys = Object.keys;
  isTodayHoliday: Boolean = false;

  staffList;
  attTypes = [
    {
      name: 'PRESENT',
      value: 'PRESENT',
    }, {
      name: 'ABSENT',
      value: 'ABSENT',
    }, {
      name: 'HALF DAY',
      value: 'HALF_DAY',
    }
  ];

  constructor(private staffService: StaffService, private router: Router, private toastr: ToastrService,
              private authoritiesService: AuthoritiesService) {}

  setUpTakeAttendance() {
    forkJoin(
      this.staffService.getStaffListBySchoolInfoId(),
      this.staffService.getTodaysAttendance()
    ).subscribe(([r1, r2]) => {
      this.staffList = r1;
      for (const st of this.staffList) {
        for (const key in r2) {
          if (key === '' + st.id) {
            st.attendance = r2[key][0].attendanceType;
            st.eventId = r2[key][0].id;
            st.isSaved = true;
          }
        }
        if (!st.isSaved) {
          st.attendance = 'PRESENT';
          st.eventId = null;
          st.isSaved = false;
        }
      }
    });
  }

  tabChanged(ev) {
    if (ev.index === 0) {
      this.fetchFresh();
    } else {
      this.setUpTakeAttendance();
    }
  }

  ngOnInit() {
    if (this.authoritiesService.canViewStaffAttendance()) {
      this.fetchFresh();
      this.isTodayHoliday = this.staffService.isTodayHoliday();
    } else {
      this.toastr.error('No access to view Staff Attendance', 'Error', { closeButton: true });
      this.router.navigate([`/`]);
    }
  }

  fetchFresh() {
    forkJoin(
      this.staffService.getAttendanceForSchoolInfo(this.selectedDate),
      this.staffService.getStaffListBySchoolInfoId()
    ).subscribe(([r1, r2]) => {
      this.rawAttendance = r1;
      for (const staff of r2) {
        staff.attendance = {};
      }

      for (const key in r1) {
        for (const staff of r2) {
          if (key == staff.id) {
            staff.attendance = r1[key];
            break;
          }
        }
      }

      this.prevAttendance = r2;
    });

    this.setHeader();
  }

  setHeader() {
    this.dateHeader = [];
    for (let i = 0; i <= 14; i++) {
      this.dateHeader.push({
        match: moment(this.selectedDate).subtract(i, 'days').format('YYYY-MM-DD'),
        display: moment(this.selectedDate).subtract(i, 'days').format('Do MMM')
      });
    }
  }

  canTakeStaffAttendance() {
    return this.authoritiesService.canTakeStaffAttendance();
  }
  
  findAttForDate(d, i) {
    if (this.rawAttendance[i]) {
      for (const dp of this.rawAttendance[i]) {
        if (d.match === dp.date) {
          return dp.attendanceType.charAt(0);
        }
      }
    }

    return '';
  }

  goToProfile(staff) {
    this.router.navigate([`/hr_management/staff_directory/${staff.id}`]);
  }

  saveAtt(staff) {
    if (staff.attendance && !staff.eventId) {
      const attObj = [{
        'name': 'Attendance',
        'description': null,
        'type': 'ATTENDANCE',
        'date': moment().format('YYYY-MM-DD'),
        'eventStartTime': null,
        'eventEndTime': null,
        'staffId': staff.id,
        'grade': null,
        'attendanceType': staff.attendance,
        'schoolInfoId': null
      }];

      this.staffService.takeAttendance(attObj).subscribe(data => {
        staff.eventId = data[0].id;
        staff.isSaved = true;
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    } else if (staff.attendance) {
      const attObj = [{
        'id': staff.eventId,
        'name': 'Attendance',
        'description': null,
        'type': 'ATTENDANCE',
        'date': moment().format('YYYY-MM-DD'),
        'eventStartTime': null,
        'eventEndTime': null,
        'staffId': staff.id,
        'grade': null,
        'attendanceType': staff.attendance,
        'schoolInfoId': null
      }];

      this.staffService.updateAttendance(attObj).subscribe(data => {
        staff.isSaved = true;
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    } else {
      this.toastr.error(`Select Attendance value`, 'Error', { closeButton: true });
    }
  }

}
