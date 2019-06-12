import {Component, OnDestroy, OnInit} from '@angular/core';
import {MatDialogRef} from '@angular/material';
import {StaffService} from '../../../_service/staff.service';
import * as moment from 'moment';
import {ToastrService} from 'ngx-toastr';
import {AuthenticationService} from '../../../_service/auth.service';
import {Router} from '@angular/router';
import {TitleCasePipe} from '@angular/common';

@Component({
  selector: 'app-compose-leave-application',
  templateUrl: './compose-leave-application.component.html',
  styleUrls: ['./compose-leave-application.component.scss']
})
export class ComposeLeaveApplicationComponent implements OnInit, OnDestroy {

  subscriptionList = [];

  uc;
  staff;
  moment = moment;
  fromDate: Date;
  toDate: Date;
  reason = '""';
  description;
  leaveCount;

  isCancelled;
  datesSelected;

  constructor(private dialogRef: MatDialogRef<ComposeLeaveApplicationComponent>,
              private authService: AuthenticationService,
              private router: Router,
              private staffService: StaffService,
              private toastr: ToastrService,
              private titleCasePipe: TitleCasePipe) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.staff = this.uc.currentUser.staffDTO;
    }
  }

  get staffName() {
    return this.titleCasePipe.transform(this.staff.firstName + ' ' + this.staff.lastName);
  }

  onCancelClick(): void {
    this.isCancelled = true;
    this.dialogRef.close();
  }

  onSubmitClick(): void {
    if (this.reason) {
      this.subscriptionList.push(
        this.staffService.submitStaffLeaveApplication(this.fromDate, this.toDate, this.reason, this.description).subscribe(() => {
          this.toastr.success('Leave Application submitted', 'Success', { closeButton: true });
          this.dialogRef.close();
        }, error => {
          if (!this.isCancelled) {
            this.toastr.error(error, 'Error', { closeButton: true });
          }
        })
      );
    } else {
      this.toastr.error('Reason is required', 'Error', { closeButton: true });
    }
  }

  onDateChange(dateType?: string): void {
    if (this.fromDate && this.toDate && this.datesSelected) {
      this.subscriptionList.push(
        this.staffService.getLeaveCount(this.fromDate, this.toDate).subscribe((res) => {
          this.leaveCount = res;
        }, error => {
          this.toastr.error(error, 'Error', { closeButton: true });
        })
      );
    } else {
      this.leaveCount = undefined;
      this.datesSelected = false;
    }
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }

}
