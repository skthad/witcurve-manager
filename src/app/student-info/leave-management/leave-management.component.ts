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
  isTeachingStaff = false;
  grade;
  uc;
  schoolInfoId;
  standardId;
  selectedTab = 0;
  approvedLR = [];
  declinedLR = [];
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
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      const userType = this.uc.currentUser.type;
      this.isTeachingStaff = userType === 'TEACHING_STAFF' ? true : false;
      if (this.isTeachingStaff) {
        const staffStandards = this.uc.staffStandards;
        const staffId = this.uc.currentUser.staffDTO.id;
        for (const ss of staffStandards) {
          if (staffId === ss.classTeacherId) {
            this.standardId = ss.id;
            break;
          }
        }
        if (this.standardId) {
          this.fetchLL();
        }
      }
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
      // tslint:disable-next-line:forin
      for (const key in r1) {
        for (const al of r1[key]) {
          this.approvedLR.push(al);
        }
      }
      // tslint:disable-next-line:forin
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
