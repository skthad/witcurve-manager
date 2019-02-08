import { Component, OnInit } from '@angular/core';
import {StudentService} from '../../_service/student.service';
import {ActivatedRoute} from '@angular/router';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';

@Component({
  selector: 'app-student-profile',
  templateUrl: './student-profile.component.html',
  styleUrls: ['./student-profile.component.scss']
})
export class StudentProfileComponent implements OnInit {
  studentId;
  studentInfo;
  fullAttendance;
  leaveRequests;
  courses;
  Arr = Array;
  daysInMonth = 31;
  miy = 12;
  moment = moment;

  inbox = {
    MEETING_REQUEST: {},
    PERSONAL: {}
  };
  outbox = {
    MEETING_REQUEST: {},
    PERSONAL: {},
    SUBJECT_NOTE: {},
  };
  inboxType = 'MEETING_REQUEST';
  outboxType = 'MEETING_REQUEST';

  leaveRequests;
  filterLeave =  {approved: null};

  constructor(private studentService: StudentService, private route: ActivatedRoute) {
    this.route.params.subscribe(params => {
      this.studentId = params.id;
      this.setStudentDetails();
    });
  }

  ngOnInit() {
  }

  tabChanged(ev) {
    if (ev.index === 2) {
      this.setUpActivityLogs();
    }
  }

  setUpActivityLogs() {
    forkJoin(
      this.studentService.getActivityLog(this.studentId, 'inbox', 'MEETING_REQUEST'),
      this.studentService.getActivityLog(this.studentId, 'inbox', 'PERSONAL'),
      this.studentService.getActivityLog(this.studentId, 'out', 'MEETING_REQUEST'),
      this.studentService.getActivityLog(this.studentId, 'out', 'PERSONAL'),
      this.studentService.getActivityLog(this.studentId, 'out', 'SUBJECT_NOTE'),
    ).subscribe(([r1, r2, r3, r4, r5]) => {
      this.inbox.MEETING_REQUEST = r1;
      this.inbox.PERSONAL = r2;
      this.outbox.MEETING_REQUEST = r3;
      this.outbox.PERSONAL = r4;
      this.outbox.SUBJECT_NOTE = r5;
      console.log(this.outbox);
    });
  }

  getAttendance(d, i) {
    const partDate = moment(d).format('YYYY-MM-');
    const dd = (partDate + (i > 9 ? i : '0' + i));

    for (const dp of this.fullAttendance[this.studentId]) {
      if (dp.date === dd) {
        return dp.attendanceType.charAt(0);
      }
    }

    return '';
  }

  setStudentDetails() {
    this.studentService.getStudentInfoById(this.studentId).subscribe((si) => {
      this.studentInfo = si;
    });

    this.studentService.getStudentAttendanceForfullYearById(this.studentId).subscribe((attendanceData) => {
      this.fullAttendance = attendanceData;
    });

    this.studentService.getStudentLeaveLettersById(this.studentId).subscribe(leaveReqs => {
      this.leaveRequests = leaveReqs[('' + this.studentId)];
    });

    this.studentService.getStudentCoursesById(this.studentId).subscribe(res => {
      this.courses = res;
    });
  }

}
