import { Component, OnInit } from '@angular/core';
import {StudentService} from '../../_service/student.service';
import {AuthenticationService} from '../../_service/auth.service';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';
import {Router} from '@angular/router';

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
  isAdmin;
  keys = Object.keys;
  studentList;
  staffStandards = [];
  attTypes = [
    {
      name: 'Present',
      value: 'PRESENT',
    }, {
      name: 'Absent',
      value: 'ABSENT',
    }, {
      name: 'Half Day',
      value: 'HALF_DAY',
    }
  ];
  tabIndex = 0;

  constructor(private studentService: StudentService, private authService: AuthenticationService, private router: Router) {}

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = this.uc.currentUser.staffDTO.schoolInfo.id;
      this.roles = this.uc.currentUser.authorities;
      this.isAdmin = this.roles.indexOf('ROLE_ADMIN') !== -1;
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
      console.log(this.standardId);
      if (this.tabIndex === 0) {
        this.fetchFresh();
      } else {
        this.setUpTakeAttendance();
      }
    }
  }

  sectionChanged($event) {
    this.standardId = null;
    this.standardId = $event;
    if (this.standardId) {
      console.log(this.standardId);
      if (this.tabIndex === 0) {
        this.fetchFresh();
      } else {
        this.setUpTakeAttendance();
      }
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
    console.log(this.dateHeader);
  }

  findAttForDate(d, i) {
    for (const dp of this.rawAttendance[i]) {
      if (d.match === dp.date) {
        return dp.attendanceType.charAt(0);
      }
    }

    return '';
  }

  tabChanged(ev) {
    this.tabIndex = ev.index;
    if (ev.index === 0) {
      this.fetchFresh();
    } else {
      this.setUpTakeAttendance();
    }
  }

  setUpTakeAttendance() {
    forkJoin(
      this.studentService.getStudentByStandardId(this.standardId),
      this.studentService.getTodaysAttendanceByClassId(this.standardId)
    ).subscribe(([r1, r2]) => {
      this.studentList = r1;
      for (const st of this.studentList) {
        for (const key in r2) {
          if (key === '' + st.id) {
            st.attendance = r2[key][0].attendanceType;
            st.eventId = r2[key][0].id;
            st.isSaved = true;
          }
        }
        if (!st.isSaved) {
          st.attendance = null;
          st.eventId = null;
          st.isSaved = false;
        }
      }

      console.log(this.studentList);
    });
  }

  saveAtt(stud) {
    if (stud.attendance && !stud.eventId) {
      const attObj = [{
        'name': 'Attendance',
        'description': null,
        'type': 'ATTENDANCE',
        'date': moment().format('YYYY-MM-DD'),
        'eventStartTime': null,
        'eventEndTime': null,
        'studentId': stud.id,
        'standardId': this.standardId,
        'grade': null,
        'attendanceType': stud.attendance,
        'schoolInfoId': null
      }];

      this.studentService.takeAttendance(attObj).subscribe(data => {
        stud.eventId = data[0].id;
        stud.isSaved = true;
      });
    } else {
      const attObj = [{
        'id': stud.eventId,
        'name': 'Attendance',
        'description': null,
        'type': 'ATTENDANCE',
        'date': moment().format('YYYY-MM-DD'),
        'eventStartTime': null,
        'eventEndTime': null,
        'studentId': stud.id,
        'standardId': this.standardId,
        'grade': null,
        'attendanceType': stud.attendance,
        'schoolInfoId': null
      }];

      this.studentService.updateAttendance(attObj).subscribe(data => {
        console.log(data);
        stud.isSaved = true;
      });
    }
  }

}
