import { Component, OnInit } from '@angular/core';
import * as moment from 'moment';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {PayrollService} from '../../_service/payroll.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-payroll-cycle',
  templateUrl: './payroll-cycle.component.html',
  styleUrls: ['./payroll-cycle.component.scss']
})
export class PayrollCycleComponent implements OnInit {
  sessionStartDate;
  currentYear = new Date().getFullYear();
  payrollData;
  uc;
  schoolInfoId;
  moment = moment;

  constructor(private authService: AuthenticationService, private router: Router,
              private payrollService: PayrollService, private toastr: ToastrService,) { }

  ngOnInit() {
    console.log(moment.months());
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.sessionStartDate = this.uc['currentSessionStartDate'];
      this.payrollService.getPayrollCyclesForSchoolInfoInTheYear(this.currentYear).subscribe(data => {
        console.log(data);
        if (data.length === 0) {
          let months = moment.months();
          for (const m of months) {
            data.push({
              schoolInfoId: this.schoolInfoId,
              month: m.toUpperCase(),
              year: this.currentYear,
              cycleStart: moment(this.currentYear + '-' + m, 'YYYY-MMMM').startOf('month').format('YYYY-MM-DD'),
              cycleEnd: moment(this.currentYear + '-' + m, 'YYYY-MMMM').endOf('month').format('YYYY-MM-DD'),
              ds: new Date(moment(this.currentYear + '-' + m, 'YYYY-MMMM').startOf('month').format('YYYY-MM-DD')),
              de: new Date(moment(this.currentYear + '-' + m, 'YYYY-MMMM').endOf('month').format('YYYY-MM-DD')),
            });
          }
        } else {
          for (const d of data) {
            d.ds = new Date(d.cycleStart);
            d.de = new Date(d.cycleEnd);
          }
        }

        this.payrollData = data;
        console.log(this.payrollData);
      });
    }
  }

  updateCalcs(ev, pp, type, ind) {
    console.log(moment(ev.value).subtract(1, 'days').format('YYYY-MM-DD'));
    console.log(pp, type, ind);
    if (type === 'st') {
      this.payrollData[ind].cycleStart = moment(ev.value).format('YYYY-MM-DD');
    } else {
      this.payrollData[ind].cycleEnd = moment(ev.value).format('YYYY-MM-DD');
    }

    if (type === 'st' && ind > 0) {
      this.payrollData[ind - 1].cycleEnd = moment(ev.value).subtract(1, 'days').format('YYYY-MM-DD');
      this.payrollData[ind - 1].de = new Date(moment(ev.value).subtract(1, 'days').format('YYYY-MM-DD'));
    } else if (type === 'nd' && ind < (this.payrollData.length - 1)) {
      this.payrollData[ind + 1].cycleStart = moment(ev.value).add(1, 'days').format('YYYY-MM-DD');
      this.payrollData[ind + 1].ds = new Date(moment(ev.value).add(1, 'days').format('YYYY-MM-DD'));
    } else if (type === 'st' && moment(ev.value).format('YYYY-MM-DD') === this.payrollData[ind].cycleEnd) {
      this.payrollData[ind].cycleEnd = moment(ev.value).add(1, 'days').format('YYYY-MM-DD');
      this.payrollData[ind].de = new Date(moment(ev.value).add(1, 'days').format('YYYY-MM-DD'));
    } else if (type === 'nd' && moment(ev.value).format('YYYY-MM-DD') === this.payrollData[ind].cycleStart) {
      this.payrollData[ind].cycleStart = moment(ev.value).subtract(1, 'days').format('YYYY-MM-DD');
      this.payrollData[ind].ds = new Date(moment(ev.value).subtract(1, 'days').format('YYYY-MM-DD'));
    }
    console.log(this.payrollData);
  }

  savePayRoll() {
    this.payrollService.createPayrollCycle(this.payrollData).subscribe(data => {
      this.toastr.success('Payroll Saved', 'Error', { closeButton: true });
    }, err => {
      this.toastr.error('err', 'Error', { closeButton: true });
    });
  }

}
