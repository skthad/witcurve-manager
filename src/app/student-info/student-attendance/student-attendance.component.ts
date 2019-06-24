import { Component, OnInit } from '@angular/core';
import {StudentService} from '../../_service/student.service';
import {AuthenticationService} from '../../_service/auth.service';
import * as moment from 'moment';
import {Router} from '@angular/router';
import {AuthoritiesService} from '../../_service/authorities.service';
import {ToastrService} from 'ngx-toastr';
import {forkJoin} from 'rxjs';

@Component({
  selector: 'app-student-attendance',
  templateUrl: './student-attendance.component.html',
  styleUrls: ['./student-attendance.component.scss']
})
export class StudentAttendanceComponent implements OnInit {
  grade;
  uc;
  schoolInfoId;
  standardId;
  selectedDate = new Date();
  maxDate = new Date();
  rawAttendance;
  dateHeader = [];
  roles = [];
  keys = Object.keys;
  staffStandards = [];
  prevAttendance;

  constructor(private studentService: StudentService, private authService: AuthenticationService,
              private router: Router,
              private toastr: ToastrService,
              private authoritiesService: AuthoritiesService) {}

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else if (!this.authoritiesService.canViewStudentAttendance()) {
      this.toastr.error('No access to view Student Attendance', 'Error', { closeButton: true });
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.roles = this.uc.currentUser.authorities;
      this.staffStandards = this.uc.staffStandards;
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.standardId = null;
  }

  gradeChanged(val) {
    this.standardId = null;
    this.standardId = val;
    if (this.standardId) {
      this.fetchFresh();
    }
  }

  sectionChanged($event) {
    this.standardId = null;
    this.standardId = $event;
    if (this.standardId) {
      this.fetchFresh();
    }
  }

  fetchFresh() {
    forkJoin(
      this.studentService.getAttendanceByClassId(this.selectedDate, this.standardId),
      this.studentService.getStudentByStandardId(this.standardId)
    ).subscribe(([r1, r2]) => {
      this.rawAttendance = r1;
      for (const staff of r2) {
        staff.attendance = {};
      }

      // tslint:disable-next-line:forin
      for (const key in r1) {
        for (const stud of r2) {
          // tslint:disable-next-line:triple-equals
          if (key == stud.id) {
            stud.attendance = r1[key];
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
}
