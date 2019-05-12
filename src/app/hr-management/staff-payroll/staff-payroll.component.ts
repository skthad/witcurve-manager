import {Component, Inject, OnInit} from '@angular/core';
import * as moment from 'moment';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {PayrollService} from '../../_service/payroll.service';
import {ToastrService} from 'ngx-toastr';
import {StaffService} from '../../_service/staff.service';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material';

@Component({
  selector: 'app-staff-payroll',
  templateUrl: './staff-payroll.component.html',
  styleUrls: ['./staff-payroll.component.scss']
})
export class StaffPayrollComponent implements OnInit {
  currentYear = new Date().getFullYear();
  payrollCycleInfo;
  uc;
  schoolInfoId;
  selectedPayroll;
  staffListWithAttendance;
  moment = moment;

  constructor(private authService: AuthenticationService, private router: Router,
              private payrollService: PayrollService, private toastr: ToastrService,
              private staffService: StaffService, public dialog: MatDialog) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.payrollService.getPayrollCyclesForSchoolInfoInTheYear(this.currentYear).subscribe(data => {
        this.payrollCycleInfo = data;
        for (const pp of this.payrollCycleInfo) {
          const currentDate = new Date();
          if (this.moment(currentDate).format('MMMM').toUpperCase() === pp.month) {
            this.selectedPayroll = pp;
          }
        }
        this.getStaffAttendance();
      });
    }
  }

  getStaffAttendance() {
    this.staffService.getAttendanceForSchoolInfoInDateRange(this.selectedPayroll.cycleStart, this.selectedPayroll.cycleEnd)
      .subscribe(data => {
        this.formatAttendanceForPayroll(data);
      });
  }

  formatAttendanceForPayroll(data) {
    const dataArray = [];
    for (const key in data) {
      const dp = data[key];
      const obj = {
        name: dp[0].staffName,
        staffId: dp[0].staffId,
        noOfAbsent: 0,
        noOfPresent: 0,
      };

      for (const d of dp) {
        if (d.attendanceType === 'ABSENT') {
          obj.noOfAbsent++;
        } else {
          obj.noOfPresent++;
        }
      }

      dataArray.push(obj);
    }
    console.log(dataArray);
    this.staffListWithAttendance = dataArray;
  }

  openPayrollDialog(pcd) {
    console.log(pcd);
    const dialogRef = this.dialog.open(StaffPayrollDialogComponent, {
      width: '800',
      data: pcd
    });
  }

  goToProfile(staff) {
    this.router.navigate([`/hr_management/staff_directory/${staff.id}`]);
  }

}

@Component({
  selector: 'payroll-dialog',
  templateUrl: './payroll-dialog.component.html',
  styleUrls: ['./staff-payroll.component.scss']
})
export class StaffPayrollDialogComponent {
  pcd;
  constructor(
    public dialogRef: MatDialogRef<StaffPayrollDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data) {
    this.pcd = data;
  }
}
