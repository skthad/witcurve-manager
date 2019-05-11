import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {AuthenticationService} from './auth.service';

import * as moment from 'moment';

@Injectable()
export class PayrollService {
  uc;
  schoolInfoId;

  constructor(private http: HttpClient, private authService: AuthenticationService) {
    this.uc = authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
  }

  getPayrollCyclesForSchoolInfoInTheYear(year) {
    return this.http.get<any>(`${environment.apiUrl}/api/payroll-cycle/school-info/${this.schoolInfoId}?year=${year}`);
  }

  createPayrollCycle(data) {
    return this.http.post(`${environment.apiUrl}/api/payroll-cycle`, data);
  }
}
