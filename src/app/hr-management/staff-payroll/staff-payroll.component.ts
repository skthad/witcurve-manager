import {Component, Inject, OnInit} from '@angular/core';
import * as moment from 'moment';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {PayrollService} from '../../_service/payroll.service';
import {ToastrService} from 'ngx-toastr';
import {StaffService} from '../../_service/staff.service';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material';
import { AuthoritiesService } from '../../_service/authorities.service';
import {SettingsService} from '../../_service/settings.service';
import * as jspdf from 'jspdf';
import html2canvas from 'html2canvas';
import { faFilePdf } from '@fortawesome/free-solid-svg-icons';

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
  selectedPayrollCycle;
  staffPayrollList;
  schoolId;
  attendanceSettings;
  gracePenaltyNumDays;
  latePenaltyNumDays;
  moment = moment;

  constructor(private authService: AuthenticationService, private router: Router,
              private payrollService: PayrollService, private toastr: ToastrService,
              private authoritiesService: AuthoritiesService,
              private settingsService: SettingsService,
              private staffService: StaffService, public dialog: MatDialog) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.uc = this.authService.getUserContext();
      this.schoolId = this.uc['currentAcademicSession'].schoolInfo.school.id;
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
            this.selectedPayrollCycle = pp;
            break;
          }
        }
        this.getAllStaffPayroll();
      });
    }
  }

  getAllStaffPayroll() {
    if (this.selectedPayrollCycle) {
      this.staffService.getPayrollForAllStaffsBySchoolInfoId(this.selectedPayrollCycle.id)
        .subscribe(data => {
          this.staffPayrollList = data;
        });
      this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'STAFF_ATTENDANCE')
        .subscribe(attSettings => {
          this.attendanceSettings = attSettings;
          for (const setting of this.attendanceSettings) {
            if (setting.fieldName === 'GRACE_PENALTY') {
              this.gracePenaltyNumDays = setting.fieldValue;
            }

            if (setting.fieldName === 'LATE_PENALTY') {
              this.latePenaltyNumDays = setting.fieldValue;
            }
          }
        });
    }
  }

  viewPayslip(pcd) {
    const payrollStaffObj = {
      pcd: pcd,
      latePenaltyNumDays: this.latePenaltyNumDays,
      gracePenaltyNumDays: this.gracePenaltyNumDays,
    };
    const dialogRef = this.dialog.open(StaffPayslipDialogComponent, {
      width: '1000px',
      data: payrollStaffObj
    });
  }

  openPayrollDialog(pcd) {
    const payrollStaffObj = {
      pcd: pcd,
      latePenaltyNumDays: this.latePenaltyNumDays,
      gracePenaltyNumDays: this.gracePenaltyNumDays,
    };
    const dialogRef = this.dialog.open(StaffPayrollDialogComponent, {
      width: '800',
      data: payrollStaffObj
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getAllStaffPayroll();
      }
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
  daysView = true;
  latePenaltyNumDays;
  gracePenaltyNumDays;
  salaryFigure;
  dedFigure;
  leaveAccrual;
  payableDays;
  lgd;
  lwp;
  min;
  constructor(
    public dialogRef: MatDialogRef<StaffPayrollDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data, private staffService: StaffService, private toastr: ToastrService) {
    this.pcd = data.pcd;
    this.latePenaltyNumDays = data.latePenaltyNumDays;
    this.gracePenaltyNumDays = data.gracePenaltyNumDays;
    this.lwp = this.pcd.absentDays;
    this.leaveAccrual = this.pcd['payrollDetails']['staff'].leaveAccrual;
    this.payableDays = this.pcd.onTimeDays + this.pcd.graceDays + this.pcd.lateDays + this.pcd.nonWorkingDays;
    this.lgd = (this.pcd.lateDays / this.latePenaltyNumDays) + (this.pcd.lateDays / this.gracePenaltyNumDays);
    this.min = Math.max(0, (this.pcd.absentDays - this.leaveAccrual));
    this.salaryFigure = this.pcd.basicSalary + this.pcd.houseRentAllowance + this.pcd.conveyanceAllowance
      + this.pcd.medicalAllowance + this.pcd.managerialAllowance + this.pcd.leaveTravelAllowance + this.pcd.bonus;
    this.dedFigure = this.pcd.providentFund + this.pcd.professionalTax + this.pcd.incomeTax;
  }

  addLWP() {
    if (this.lwp < this.pcd.absentDays) {
      this.lwp++;
    }
  }

  subLWP() {
    if (this.lwp > this.min) {
      this.lwp--;
      this.leaveAccrual--;
    }
  }

  getPayableSalary() {
    let netSalary = this.salaryFigure - this.dedFigure;
    netSalary = netSalary - (netSalary * (this.lgd / this.payableDays));
    return (netSalary + this.pcd.miscEarnings - this.pcd.miscDeductions).toFixed(2);
  }

  generatePayslip() {
    this.pcd.paidDays = this.payableDays;
    this.pcd['payrollDetails']['staff'].leaveAccrual = this.leaveAccrual;
    this.staffService.generatePayrollForStaff(this.pcd).subscribe(data => {
      this.toastr.success('Payroll Generated', 'Success', {closeButton: true});
      this.dialogRef.close('success');
    }, err => {
      this.toastr.error(err, 'Error', {closeButton: true});
    });
  }
}

@Component({
  selector: 'payslip-dialog',
  templateUrl: './payslip-dialog.component.html',
  styleUrls: ['./staff-payroll.component.scss']
})
export class StaffPayslipDialogComponent {
  faFilePdf = faFilePdf;
  pcd;
  latePenaltyNumDays;
  gracePenaltyNumDays;
  salaryFigure;
  dedFigure;
  leaveAccrual;
  payableDays;
  lateDed;
  lgd;
  lwp;
  min;
  constructor(
    public dialogRef: MatDialogRef<StaffPayrollDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data, private staffService: StaffService, private toastr: ToastrService) {
    this.pcd = data.pcd;
    this.latePenaltyNumDays = data.latePenaltyNumDays;
    this.gracePenaltyNumDays = data.gracePenaltyNumDays;
    this.lwp = this.pcd.absentDays;
    this.leaveAccrual = this.pcd['payrollDetails']['staff'].leaveAccrual;
    this.payableDays = this.pcd.onTimeDays + this.pcd.graceDays + this.pcd.lateDays + this.pcd.nonWorkingDays;
    this.lgd = (this.pcd.lateDays / this.latePenaltyNumDays) + (this.pcd.lateDays / this.gracePenaltyNumDays);
    this.min = Math.max(0, (this.pcd.absentDays - this.leaveAccrual));
    this.salaryFigure = this.pcd.basicSalary + this.pcd.houseRentAllowance + this.pcd.conveyanceAllowance
      + this.pcd.medicalAllowance + this.pcd.managerialAllowance + this.pcd.leaveTravelAllowance + this.pcd.bonus;
    this.dedFigure = this.pcd.providentFund + this.pcd.professionalTax + this.pcd.incomeTax;
    const netSalary = this.salaryFigure - this.dedFigure;
    this.lateDed = netSalary * ((this.lgd / this.payableDays));
  }

  printPayrolAsPDF() {
    const data = document.getElementById('print-pdf');
    html2canvas(data).then(canvas => {
      // Few necessary setting options
      const imgWidth = 208;
      const pageHeight = 295;
      const imgHeight = canvas.height * imgWidth / canvas.width;
      const heightLeft = imgHeight;

      const contentDataURL = canvas.toDataURL('image/png');
      const pdf = new jspdf('p', 'mm', 'a4'); // A4 size page of PDF
      const position = 0;
      pdf.addImage(contentDataURL, 'PNG', 0, position, imgWidth, imgHeight);
      pdf.save('Payslip.pdf'); // Generated PDF
    });
  }
}
