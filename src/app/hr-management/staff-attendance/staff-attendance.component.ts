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
  isTAEdit = false;

  staffList;
  attTypes = [
    {
      name: 'Present',
      value: 'PRESENT',
    }, {
      name: 'Absent',
      value: 'ABSENT',
    }, {
      name: 'Grace',
      value: 'GRACE',
    }, {
      name: 'Late',
      value: 'LATE',
    }, {
      name: 'Half Day',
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
      this.isTAEdit = false;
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
          this.isTAEdit = true;
        }
      }

      for (const stu of this.staffList) {
        if (stu.isSaved) {
          this.isTAEdit = false;
          break;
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

      // tslint:disable-next-line:forin
      for (const key in r1) {
        for (const staff of r2) {
          // tslint:disable-next-line:triple-equals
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
    for (let i = 0; i <= 10; i++) {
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

  getAttendanceText(attVal) {
    for (const att of this.attTypes) {
      if (attVal === att.value) {
        return att.name;
      }
    }
  }

  saveAllAttendance() {
    const attPostList = [];
    const attPutList = [];
    for (const staff of this.staffList) {
      if (staff.eventId) {
        attPutList.push({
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
        });
      } else {
        attPostList.push({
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
        });
      }
    }

    if (attPostList.length > 0 && attPutList.length > 0) {
      forkJoin(
        this.staffService.takeAttendance(attPostList),
        this.staffService.updateAttendance(attPutList)
      ).subscribe(([r1, r2]) => {
        this.toastr.success('Attendance Marked', 'Success', {closeButton: true});
        this.setUpTakeAttendance();
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    } else if (attPostList.length === 0) {
      this.staffService.updateAttendance(attPutList).subscribe(data => {
        this.toastr.success('Attendance Marked', 'Success', {closeButton: true});
        this.setUpTakeAttendance();
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    } else {
      this.staffService.takeAttendance(attPostList).subscribe(data => {
        this.toastr.success('Attendance Marked', 'Success', {closeButton: true});
        this.setUpTakeAttendance();
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

}
