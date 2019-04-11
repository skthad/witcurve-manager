import { Component, OnInit } from '@angular/core';
import {StudentService} from '../../_service/student.service';
import {AuthenticationService} from '../../_service/auth.service';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';
import {Router} from '@angular/router';
import {AuthoritiesService} from '../../_service/authorities.service';
import {ToastrService} from 'ngx-toastr';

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
  studentList;
  staffStandards = [];

  constructor(private studentService: StudentService, private authService: AuthenticationService,
              private router: Router,
              private toastr: ToastrService,
              private authoritiesService: AuthoritiesService) {}

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else if (!this.authoritiesService.canViewStudentAttendance()) {
      this.toastr.error('No Access to view Student Attendance', 'Error', { closeButton: true });
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = this.uc.currentAcademicSession.schoolInfo.id;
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
    this.studentService.getAttendanceByClassId(this.selectedDate, this.standardId).subscribe(attList => {
      this.rawAttendance = attList;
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

  findAttForDate(d, i) {
    for (const dp of this.rawAttendance[i]) {
      if (d.match === dp.date) {
        return dp.attendanceType.charAt(0);
      }
    }

    return '';
  }
}
