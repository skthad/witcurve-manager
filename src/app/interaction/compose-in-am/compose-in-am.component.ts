import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {AuthenticationService} from '../../_service/auth.service';
import {StaffService} from '../../_service/staff.service';
import {ToastrService} from 'ngx-toastr';
import * as moment from 'moment';

@Component({
  selector: 'app-compose-in-am',
  templateUrl: './compose-in-am.component.html',
  styleUrls: ['./compose-in-am.component.scss']
})
export class ComposeInAmComponent implements OnInit {
  messageType = 'PERSONAL';
  meetingDate;
  messageSubject = '';
  messageBody = '';
  currentDate = new Date();
  selectedCourse;
  studentStandardList;
  selectedStudent;
  staffId;
  userId;
  staffStandardCourses;
  time;
  uc;
  schoolInfoId;

  constructor(public dialogRef: MatDialogRef<ComposeInAmComponent>,
              @Inject(MAT_DIALOG_DATA) public message: string, private authService: AuthenticationService,
              private staffService: StaffService, private toastr: ToastrService) { }

  onNoClick(): void {
    this.dialogRef.close();
  }

  ngOnInit(): void {
    this.uc = this.authService.getUserContext();
    this.staffId = this.uc.currentUser.staffDTO.id;
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    this.userId = this.uc.currentUser.id;
    this.staffService.getCourseTeachersByStaffId(this.staffId).subscribe(ct => {
      this.staffStandardCourses = ct;
    });
  }

  sendMessage() {
    if (this.messageType === 'PERSONAL') {
      if (!this.selectedStudent || !this.messageSubject || !this.messageBody) {
        this.toastr.error('Please Fill All Fields', 'Error', {closeButton: true});
        return;
      }
      const personalMail = {
        messageType: 'PERSONAL',
        toUserId: this.selectedStudent['student']['userId'],
        fromUserId: this.userId,
        messageDTOs: [{
          'subject': this.messageSubject,
          'body': this.messageBody,
          'fromUserId': this.userId,
          'toUserId': this.selectedStudent['student']['userId']
        }]
      };
      this.staffService.createMessageThread(personalMail).subscribe(data => {
        this.dialogRef.close('Message Sent');
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    } else if (this.messageType === 'SUBJECT_NOTE') {
      if (!this.selectedCourse || !this.messageSubject || !this.messageBody) {
        this.toastr.error('Please Fill All Fields', 'Error', {closeButton: true});
        return;
      }
      const snMail = {
        messageType: 'SUBJECT_NOTE',
        fromUserId: this.userId,
        courseTeacherDTO: {
          id: this.selectedCourse.id,
        },
        messageDTOs: [{
          'subject': this.messageSubject,
          'body': this.messageBody,
          'fromUserId': this.userId,
        }]
      };
      this.staffService.createMessageThread(snMail).subscribe(data => {
        this.dialogRef.close('Group Message Sent');
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    } else if (this.messageType === 'MEETING_REQUEST') {
      if (!this.selectedStudent || !this.messageSubject || !this.messageBody || !this.meetingDate) {
        this.toastr.error('Please Fill All Fields', 'Error', {closeButton: true});
        return;
      } else if (!this.time || !this.time.hour || !this.time.minute) {
        this.toastr.error('Time Not Filled Properly', 'Error', {closeButton: true});
        return;
      }
      console.log(this.time);
      const h = this.time.hour;
      const m = this.time.minute;
      const mrMail = {
        messageType: 'MEETING_REQUEST',
        toUserId: this.selectedStudent['student']['userId'],
        fromUserId: this.userId,
        meetingDate: moment(this.meetingDate).format('YYYY-MM-DD'),
        meetingTime: '' + (h < 10 ? '0' + h : h) + (m < 10 ? '0' + m : m),
        courseTeacherDTO: {
          id: this.selectedCourse.id,
        },
        messageDTOs: [{
          'subject': this.messageSubject,
          'body': this.messageBody,
          'fromUserId': this.userId,
          'toUserId': this.selectedStudent['student']['userId']
        }]
      };
      this.staffService.createMessageThread(mrMail).subscribe(data => {
        this.dialogRef.close('Message Sent');
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    } else {
      if (!this.messageSubject || !this.messageBody) {
        this.toastr.error('Please Fill All Fields', 'Error', {closeButton: true});
        return;
      }
      const adminMail = {
        messageType: 'PERSONAL',
        schoolBoardAdminMessage: true,
        toUserId: this.getAdminUserId(),
        fromUserId: this.userId,
        messageDTOs: [{
          'subject': this.messageSubject,
          'body': this.messageBody,
          'fromUserId': this.userId,
          'toUserId': this.getAdminUserId()
        }]
      };
      this.staffService.createMessageThread(adminMail).subscribe(data => {
        this.dialogRef.close('Message Sent to Admin');
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    }
  }

  getAdminUserId() {
    const institutes = this.uc.instituteMap;
    const instiMap = institutes;
    if (this.schoolInfoId) {
      // tslint:disable-next-line:forin
      for (const i in instiMap) {
        // tslint:disable-next-line:forin
        for (const j in instiMap[i].schoolMap) {
          for (const schInfo of instiMap[i].schoolMap[j].schoolInfos) {
            // tslint:disable-next-line:triple-equals
            if (schInfo.id == this.schoolInfoId) {
              return schInfo.mainSchoolInfoUserId;
            }
          }
        }
      }
    }

    return null;
  }

  getStudents() {
    console.log(this.selectedCourse);
    this.staffService.getStudentStandardByStandardId(this.selectedCourse.standard.id).subscribe(ss => {
      this.studentStandardList = ss;
    });
  }

}
