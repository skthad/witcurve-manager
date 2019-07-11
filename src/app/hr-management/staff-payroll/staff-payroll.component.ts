import {Component, Inject, OnInit} from '@angular/core';
import * as moment from 'moment';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {PayrollService} from '../../_service/payroll.service';
import {ToastrService} from 'ngx-toastr';
import {StaffService} from '../../_service/staff.service';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material';
import { AuthoritiesService } from '../../_service/authorities.service';
import {forkJoin} from 'rxjs';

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
  staffList;
  selectedPayroll;
  staffListWithAttendance;
  moment = moment;

  constructor(private authService: AuthenticationService, private router: Router,
              private payrollService: PayrollService, private toastr: ToastrService,
              private authoritiesService: AuthoritiesService,
              private staffService: StaffService, public dialog: MatDialog) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      if (!this.authoritiesService.hasPayrollAccess()) {
        this.toastr.error('No access for Payroll', 'Error', {closeButton: true});
        this.router.navigate(['/hr_management']);
        return;
      }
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
    forkJoin(
      this.staffService.getStaffListBySchoolInfoId(),
      this.staffService.getAttendanceForSchoolInfoInDateRange(this.selectedPayroll.cycleStart, this.selectedPayroll.cycleEnd)
    ).subscribe(([r1, r2]) => {
      this.staffList = r1;
      for (const st of this.staffList) {
        st.present = 0;
        st.absent = 0;
        st.grace = 0;
        st.late = 0;
        for (const key in r2) {
          if (key === '' + st.id) {
            for (const att of r2[key]) {
              switch (att.attendanceType) {
                case 'PRESENT':
                  st.present++;
                  break;
                case 'ABSENT':
                  st.absent++;
                  break;
                case 'GRACE':
                  st.grace++;
                  break;
                case 'LATE':
                  st.late++;
                  break;
              }
            }
          }
        }
      }
    });
    /*this.staffService.getAttendanceForSchoolInfoInDateRange(this.selectedPayroll.cycleStart, this.selectedPayroll.cycleEnd)
      .subscribe(data => {
        this.formatAttendanceForPayroll(data);
      });*/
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
    this.staffListWithAttendance = dataArray;
  }

  openPayrollDialog(pcd) {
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
