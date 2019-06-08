import {Component, Inject, Input, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {AuthenticationService} from '../../_service/auth.service';
import {StaffService} from '../../_service/staff.service';
import {ToastrService} from 'ngx-toastr';
import {StudentService} from '../../_service/student.service';

@Component({
  selector: 'app-compose-admin',
  templateUrl: './compose-admin.component.html',
  styleUrls: ['./compose-admin.component.scss']
})
export class ComposeAdminComponent implements OnInit {
  messageSubject;
  messageBody;
  userId;
  uc;
  messageTo = 'staff';
  schoolInfoId;
  staffList;
  studentList;
  selectedStudent;
  selectedStaff;

  constructor(public dialogRef: MatDialogRef<ComposeAdminComponent>,
              @Inject(MAT_DIALOG_DATA) public message: string, private authService: AuthenticationService,
              private staffService: StaffService,
              private toastr: ToastrService) {
    this.studentList = message['studentList'];
    this.staffList = message['staffList'];
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  ngOnInit(): void {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    this.userId = this.uc.currentUser.id;
  }

  sendMessage() {
    if (this.messageTo === 'staff') {
      if (!this.messageSubject || !this.messageBody || !this.selectedStaff) {
        this.toastr.error('Please Fill All Fields', 'Error', {closeButton: true});
        return;
      }
      const adminMail = {
        messageType: 'PERSONAL',
        schoolBoardAdminMessage: true,
        toUserId: this.selectedStaff.userId,
        fromUserId: this.userId,
        messageDTOs: [{
          'subject': this.messageSubject,
          'body': this.messageBody,
          'fromUserId': this.userId,
          'toUserId': this.selectedStaff.userId
        }]
      };
      this.staffService.createMessageThread(adminMail).subscribe(data => {
        this.dialogRef.close('Message Sent to Staff');
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    } else {
      if (!this.messageSubject || !this.messageBody || !this.selectedStudent) {
        this.toastr.error('Please Fill All Fields', 'Error', {closeButton: true});
        return;
      }
      const adminMail = {
        messageType: 'PERSONAL',
        schoolBoardAdminMessage: true,
        toUserId: this.selectedStudent.student.userId,
        fromUserId: this.userId,
        messageDTOs: [{
          'subject': this.messageSubject,
          'body': this.messageBody,
          'fromUserId': this.userId,
          'toUserId': this.selectedStudent.student.userId
        }]
      };
      this.staffService.createMessageThread(adminMail).subscribe(data => {
        this.dialogRef.close('Message Sent to Parent');
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    }

  }

}
