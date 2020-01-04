import { Component, OnInit } from '@angular/core';
import {StudentService} from '../../_service/student.service';
import {ActivatedRoute, Router} from '@angular/router';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';
import {ConfirmationDialogComponent} from '../../shared/confirmation-dialog/confirmation-dialog.component';
import {MatDialog} from '@angular/material';
import {ToastrService} from 'ngx-toastr';
import {AuthenticationService} from '../../_service/auth.service';

@Component({
  selector: 'app-student-profile',
  templateUrl: './student-profile.component.html',
  styleUrls: ['./student-profile.component.scss']
})
export class StudentProfileComponent implements OnInit {
  studentId;
  userId;
  studentInfo;
  standardInfo;
  student;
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
  };
  inboxType = 'MEETING_REQUEST';
  outboxType = 'MEETING_REQUEST';
  isTeachingStaff = false;

  constructor(private studentService: StudentService, private route: ActivatedRoute, private authService: AuthenticationService,
              private toastr: ToastrService, public dialog: MatDialog, private router: Router) {
    this.route.params.subscribe(params => {
      this.studentId = params.id;
      this.setStudentDetails();
    });
  }

  ngOnInit() {
    const uc = this.authService.getUserContext();
    if (!uc) {
      this.router.navigate(['/']);
    } else {
      const userType = uc.currentUser.type;
      this.isTeachingStaff = userType === 'TEACHING_STAFF' ? true : false;
    }
  }

  tabChanged(ev) {
    if (ev.index === 2) {
      this.setUpActivityLogs();
    }
  }

  setUpActivityLogs() {
    forkJoin(
      this.studentService.getActivityLog(this.userId, 'inbox', 'MEETING_REQUEST'),
      this.studentService.getActivityLog(this.userId, 'inbox', 'PERSONAL'),
      this.studentService.getActivityLog(this.userId, 'out', 'MEETING_REQUEST'),
      this.studentService.getActivityLog(this.userId, 'out', 'PERSONAL'),
    ).subscribe(([r1, r2, r3, r4]) => {
      this.inbox.MEETING_REQUEST = r1;
      this.inbox.PERSONAL = r2;
      this.outbox.MEETING_REQUEST = r3;
      this.outbox.PERSONAL = r4;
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

  openDeleteDialog(studentInfo) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm deletion of student ' + studentInfo.firstName + ' ' + studentInfo.lastName,
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.studentService.deleteStudentById(studentInfo.id).subscribe(data => {
          this.toastr.success('Student Deleted', 'Success', {closeButton: true});
          this.router.navigate([`/student_info`]);
        }, err => {
          this.toastr.error(err, 'Error', {closeButton: true});
        });
      }
    });
  }

  setStudentDetails() {
    this.studentService.getStudentStandardById(this.studentId).subscribe((si) => {
      this.student = si;
      this.studentInfo = si.student;
      this.standardInfo = si.standard;
      this.userId = si.student.userId;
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
