import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { MessageService } from '../../_service/message.service';

@Component({
  selector: 'app-email',
  templateUrl: './email.component.html',
  styleUrls: ['./email.component.scss']
})
export class EmailComponent implements OnInit {
  staffs = false;
  allStudents = false;
  selectStudents = false;
  messageBody = '';
  csFormatted = [];
  subject = '';
  constructor(private toastr: ToastrService, private messService: MessageService) { }

  ngOnInit() {
  }

  recipentChanged(data) {
    this[data.type] = data.value;
  }

  getSelectedGrades() {
    const sg = [];
    for (const std of this.csFormatted) {
      for (const sec of std.sections) {
        if (sec.isSelected) {
          sg.push(sec.stdId);
        }
      }
    }
    return sg;
  }

  postBulkEmail() {
    const sg = this.getSelectedGrades();
    const messObj = {};
    if (this.selectStudents && !this.staffs && sg.length === 0) {
      this.toastr.error('Select Recipients', 'Error', { closeButton: true });
      return;
    } else if (!this.subject || this.subject.trim() === '') {
      this.toastr.error('Please add a subject', 'Error', { closeButton: true });
      return;
    } else if (this.messageBody.trim() === '') {
      this.toastr.error('Message Body is Empty', 'Error', { closeButton: true });
      return;
    } else {
      messObj['subject'] = this.subject;
      messObj['body'] = this.messageBody;
      if (this.allStudents) {
        messObj['studentList'] = '-1';
      } else if (sg.length !== 0) {
        messObj['standardList'] = sg.join(',');
      }
      if (this.staffs) {
        messObj['staffList'] = '-1';
      }

      this.messService.postBulkEmail(messObj).subscribe(() => {
        this.toastr.success('Email Sent', 'Success', { closeButton: true });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }
}
