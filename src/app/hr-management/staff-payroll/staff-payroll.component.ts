import { Component, OnInit } from '@angular/core';
import * as moment from 'moment';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {PayrollService} from '../../_service/payroll.service';
import {ToastrService} from 'ngx-toastr';
import {StaffService} from '../../_service/staff.service';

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
  staffList;
  moment = moment;

  constructor(private authService: AuthenticationService, private router: Router,
              private payrollService: PayrollService, private toastr: ToastrService, private staffService: StaffService, ) { }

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
      });

      this.staffService.getStaffListBySchoolInfoId()
        .subscribe((data) => {
          this.staffList = data;
        });
    }
  }

  goToProfile(staff) {
    this.router.navigate([`/hr_management/staff_directory/${staff.id}`]);
  }

}
