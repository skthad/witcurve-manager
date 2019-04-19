import {Component, OnInit} from '@angular/core';
import { forkJoin, Observable, Subscription } from 'rxjs';
import * as moment from 'moment';
import { StudentService } from '../../_service/student.service';
import { AuthenticationService } from '../../_service/auth.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.component.html',
})
export class AttendanceComponent implements OnInit {
  studentList;
  userContext;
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
  standardId;
  grade;
  staffStandards = [];
  schoolInfoId;
  subscriptionList: Subscription[] = [];

  constructor(private authenticationService: AuthenticationService,
              private studentService: StudentService,
              private router: Router) {
    this.userContext = this.authenticationService.getUserContext();
  }

  ngOnInit() {
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.standardId = null;
  }

  sectionChanged($event) {
    this.standardId = $event;
    if (this.standardId) {
      this.setUpTakeAttendance();
    }
  }

  setUpTakeAttendance() {
    this.studentList = [];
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
        stud.isSaved = true;
      });
    }
  }
}
