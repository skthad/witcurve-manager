import { Component, OnInit, ViewChild } from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {MessageService} from '../../_service/message.service';

@Component({
  selector: 'app-sms',
  templateUrl: './sms.component.html',
  styleUrls: ['./sms.component.scss']
})
export class SmsComponent implements OnInit {
  staffs = false;
  allStudents = false;
  selectStudents = false;
  messageBody = '';
  csFormatted = [];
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

  postBulkMessage() {
    const sg = this.getSelectedGrades();
    const messObj = {};
    if (this.selectStudents && !this.staffs && sg.length === 0) {
      this.toastr.error('Select Recipients', 'Error', { closeButton: true });
      return;
    } else if (this.messageBody.trim() === '') {
      this.toastr.error('Message Body is Empty', 'Error', { closeButton: true });
      return;
    } else {
      messObj['body'] = this.messageBody;
      if (this.allStudents) {
        messObj['studentList'] = '-1';
      } else if (sg.length !== 0) {
        messObj['standardList'] = sg.join(',');
      }

      if (this.staffs) {
        messObj['staffList'] = '-1';
      }
      console.log(messObj);
      this.messService.postBulkMessage(messObj).subscribe(data => {
        this.toastr.success('Message Sent', 'Success', { closeButton: true });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

}
