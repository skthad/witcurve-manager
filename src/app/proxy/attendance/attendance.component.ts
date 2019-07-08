import {Component, OnInit} from '@angular/core';
import { forkJoin, Observable, Subscription } from 'rxjs';
import * as moment from 'moment';
import { StudentService } from '../../_service/student.service';
import { AuthenticationService } from '../../_service/auth.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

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
  attendanceOptions = {
    PRESENT: 'Present',
    ABSENT: 'Absent',
    HALF_DAY: 'Half Day',
  };
  standardId;
  grade;
  staffStandards = [];
  schoolInfoId;
  subscriptionList: Subscription[] = [];
  isTeachingStaff = false;
  isClassTeacher = false;
  classTeacherStandard = null;
  isAttendanceAlreadyTaken = true;
  isEdit = false;
  selectedDate = new Date();
  minDate;
  maxDate = new Date();

  constructor(private authenticationService: AuthenticationService,
              private studentService: StudentService,
              private toastr: ToastrService,
              private authoritiesService: AuthoritiesService,
              private router: Router) {
    this.userContext = this.authenticationService.getUserContext();
  }

  ngOnInit() {
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      this.minDate = new Date(this.userContext.currentSessionStartDate);
      this.isClassTeacher = this.authoritiesService.isClassTeacher();
      if (this.isTeachingStaff) {
        if (this.isClassTeacher) {
          this.classTeacherStandard = this.authoritiesService.getClassTeacherStandard(this.userContext.currentUser.staffDTO.id);
          this.grade = this.classTeacherStandard.grade;
          this.sectionChanged(this.classTeacherStandard.id);
        } else {
          this.toastr.error('No access for take attendance', 'Error', { closeButton: true });
          this.router.navigate([`/`]);
        }
      }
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
    this.isAttendanceAlreadyTaken = true;
    this.isEdit = false;
    forkJoin(
      this.studentService.getStudentByStandardId(this.standardId),
      this.studentService.getAttendanceByDateClassId(this.selectedDate, this.standardId)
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
          /***Means attendance is not taken, By default value will be present***/
          st.attendance = 'PRESENT';
          st.eventId = null;
          st.isSaved = false;
          this.isAttendanceAlreadyTaken = false;
          this.isEdit = true;
        }
      }

      for (const stu of this.studentList) {
        if (stu.isSaved) {
          this.isEdit = false;
          break;
        }
      }
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  editAttendance() {
    this.isEdit = true;
    this.isAttendanceAlreadyTaken = true;
  }

  saveAllAttendance() {
    const existingAttendance = [];
    const newAttendance = [];
    for (const stud of this.studentList) {
      if (stud.attendance) {
        const attObj = {
          'name': 'Attendance',
          'description': null,
          'type': 'ATTENDANCE',
          'date': moment(this.selectedDate).format('YYYY-MM-DD'),
          'eventStartTime': null,
          'eventEndTime': null,
          'studentId': stud.id,
          'standardId': this.standardId,
          'grade': null,
          'attendanceType': stud.attendance,
          'schoolInfoId': null
        };
        if (stud.eventId) {
          attObj['id'] = stud.eventId;
          existingAttendance.push(attObj);
        } else {
          newAttendance.push(attObj);
        }
      }
    }
    const requests = [];
    let hasNewAttendance = false;
    let hasExistingAttendance = false;
    if (newAttendance.length > 0) {
      requests.push(this.studentService.takeAttendance(newAttendance));
      hasNewAttendance = true;
    }
    if (existingAttendance.length > 0) {
      requests.push(this.studentService.updateAttendance(existingAttendance));
      hasExistingAttendance = true;
    }
    if (hasNewAttendance || hasExistingAttendance) {
      forkJoin(
        requests
      ).subscribe(([r1, r2]) => {
        this.isAttendanceAlreadyTaken = true;
        this.setUpTakeAttendance();
        this.isEdit = false;
        this.toastr.success('Successfully added/updated attendance', 'Success', { closeButton: true });
        const res = hasNewAttendance ? r1: [];
        for (const st of this.studentList) {
          for (const stud of res) {
            if (stud.studentId === st.id) {
              st.attendance = stud.attendanceType;
              st.eventId = stud.id;
              st.isSaved = true;
            }
          }
        }
      }, error => {
        console.log(error);
        this.toastr.error(error, 'Error', { closeButton: true });
      });
    }
  }
}
