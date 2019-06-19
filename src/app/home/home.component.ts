import {Component, OnDestroy, OnInit} from '@angular/core';
import {AuthoritiesService} from '../_service/authorities.service';
import {StudentService} from '../_service/student.service';
import {AuthenticationService} from '../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import * as moment from 'moment';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy {

  subscriptionList = [];

  uc;
  schoolInfoId;
  isTeachingStaff;
  standardId;

  leaveRequests = [];
  meetings = [1, 1];
  inbox = [1, 1, 1, 1];
  birthdays = [1];

  moment = moment;

  constructor(private authService: AuthenticationService,
              private authoritiesService: AuthoritiesService,
              private studentService: StudentService,
              private toastr: ToastrService,
              private router: Router) {}

  ngOnInit(): void {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.isTeachingStaff = this.authoritiesService.isTeachingStaff();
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

  fetchLL() {
    this.leaveRequests = [];
    this.studentService.getAllPendingStudentLeaveLettersforStandard(this.standardId).subscribe((ll: any[]) => {
      for (const studentId of  Object.keys(ll)) {
        this.leaveRequests = this.leaveRequests.concat(ll[studentId]);
      }
    });
  }


  approveRequest(leave) {
    leave.status = 'APPROVED';
    this.studentService.approveDeclineLeaveRequest(leave).subscribe(data => {
      this.toastr.success('Request Approved', 'Success', { closeButton: true });
      this.fetchLL();
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
      leave.status = 'PENDING';
    });
  }

  declineRequest(leave) {
    leave.status = 'DECLINED';
    this.studentService.approveDeclineLeaveRequest(leave).subscribe(data => {
      this.toastr.success('Request Declined', 'Success', { closeButton: true });
      this.fetchLL();
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
      leave.status = 'PENDING';
    });
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
