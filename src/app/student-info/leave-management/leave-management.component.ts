import { Component, OnInit } from '@angular/core';
import {StudentService} from '../../_service/student.service';
import {ToastrService} from 'ngx-toastr';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import * as moment from 'moment';

@Component({
  selector: 'app-leave-management',
  templateUrl: './leave-management.component.html',
  styleUrls: ['./leave-management.component.scss']
})
export class LeaveManagementComponent implements OnInit {
  leaveRequests: any;
  keys = Object.keys;

  grade;
  uc;
  schoolInfoId;
  standardId;
  selectedTab = 0;
  approvedLR = [];
  declinedLR = [];
  roles = [];
  isAdmin;
  staffStandards = [];
  moment = moment;

  constructor(private studentService: StudentService,
              private toastr: ToastrService,
              private authService: AuthenticationService,
              private router: Router) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');;
      this.roles = this.uc.currentUser.authorities;
      this.isAdmin = this.roles.indexOf('ROLE_ADMIN') !== -1;
      this.staffStandards = this.uc.staffStandards;
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.selectedTab = 0;
    this.standardId = null;
  }

  gradeChanged(val) {
    this.standardId = null;
    this.selectedTab = 0;
    this.standardId = val;
    if (this.standardId) {
      this.fetchLL();
    }
  }

  sectionChanged($event) {
    this.standardId = null;
    this.selectedTab = 0;
    this.standardId = $event;
    if (this.standardId) {
      this.fetchLL();
    }
  }

  fetchLL() {
    this.studentService.getAllPendingStudentLeaveLettersforStandard(this.standardId).subscribe((ll) => {
      this.leaveRequests = ll;
    });
  }

  approveRequest(leave) {
    leave.status = 'APPROVED';
    this.studentService.approveDeclineLeaveRequest(leave).subscribe(data => {
      this.toastr.success('Request Approved', 'Success', { closeButton: true });
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
      leave.status = 'PENDING';
    });
  }

  declineRequest(leave) {
    leave.status = 'DECLINED';
    this.studentService.approveDeclineLeaveRequest(leave).subscribe(data => {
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
      this.studentService.getAllApprovedStudentLeaveLettersforStandard(this.standardId),
      this.studentService.getAllDeclinedStudentLeaveLettersforStandard(this.standardId),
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
