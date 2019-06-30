import {Component, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';
import * as moment from 'moment';
import {StudentService} from '../../_service/student.service';
import {ToastrService} from 'ngx-toastr';
import {TitleCasePipe} from '@angular/common';

@Component({
  selector: 'app-leave-letter',
  templateUrl: './leave-letter.component.html',
  styleUrls: ['./leave-letter.component.scss']
})
export class LeaveLetterComponent implements OnInit, OnDestroy {

  moment = moment;
  subscriptionList = [];

  @Input() leaveRequests;
  @Output() updated = new EventEmitter();

  constructor(private studentService: StudentService,
              private toastr: ToastrService,
              private titleCasePipe: TitleCasePipe) { }

  ngOnInit() {
  }


  approveDeclinedRequest(leave, approved) {
    leave.status = approved ? 'APPROVED' : 'DECLINED';
    this.subscriptionList.push(
      this.studentService.approveDeclineLeaveRequest(leave).subscribe(data => {
        this.toastr.success('Request ' + this.titleCasePipe.transform(leave.status), 'Success', { closeButton: true });
        this.updated.emit();
      }, (err) => {
        this.toastr.error(err, 'Error', { closeButton: true });
        leave.status = 'PENDING';
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
