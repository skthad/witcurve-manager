import { Component, OnInit } from '@angular/core';
import {StaffService} from '../../_service/staff.service';
import {ToastrService} from 'ngx-toastr';
import {forkJoin} from 'rxjs';
import * as moment from 'moment';

@Component({
  selector: 'app-leave-management',
  templateUrl: './leave-management.component.html',
  styleUrls: ['./leave-management.component.scss']
})
export class LeaveManagementComponent implements OnInit {
  leaveRequests: any;
  approvedLR = [];
  declinedLR = [];
  moment = moment;
  keys = Object.keys;

  constructor(private staffService: StaffService, private toastr: ToastrService) { }

  ngOnInit() {
    this.staffService.getAllPendingStaffLeaveLetters().subscribe(ll => {
      this.leaveRequests = ll;
    });
  }

  approveRequest(leave) {
    leave.status = 'APPROVED';
    this.staffService.approveDeclineLeaveRequest(leave).subscribe(data => {
      this.toastr.success('Request Approved', 'Success', { closeButton: true });
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
      leave.status = 'PENDING';
    });
  }

  declineRequest(leave) {
    leave.status = 'DECLINED';
    this.staffService.approveDeclineLeaveRequest(leave).subscribe(data => {
      this.toastr.success('Request Declined', 'Success', { closeButton: true });
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
      leave.status = 'PENDING';
    });
  }

  getADll() {
    this.approvedLR = [];
    this.declinedLR = [];
    forkJoin(
      this.staffService.getAllApprovedStaffLeaveLetters(),
      this.staffService.getAllDeclinedStaffLeaveLetters(),
    ).subscribe(([r1, r2]) => {
      for (const key in r1) {
        for (const al of r1[key]) {
          this.approvedLR.push(al);
        }
      }
      for (const key in r2) {
        for (const dl of r2[key]) {
          this.declinedLR.push(dl);
        }
      }
    });
  }

  tabChanged(ev) {
    if (ev.index > 0) {
      this.getADll();
    }
  }

}
