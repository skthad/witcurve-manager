import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {AuthenticationService} from './auth.service';

import * as moment from 'moment';

@Injectable()
export class SettingsService {
  uc;
  schoolInfoId;

  constructor(private http: HttpClient, private authService: AuthenticationService) {
    this.uc = authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
  }

  createHoliday(holidayObj) {
    return this.http.post<any>(`${environment.apiUrl}/api/events`, holidayObj);
  }
}
