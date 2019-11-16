import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';

@Injectable()
export class AccountsService {

  constructor(private http: HttpClient) { }

  getFeeDetailsBySchoolInfo(schoolInfoId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/fee-details/school-info/${schoolInfoId}`);
  }

  saveFeeDetailsBySchoolInfo(schoolInfoId: any, feeDetails: any[]) {
    return this.http.post<any>(`${environment.apiUrl}/api/fee-details?schoolInfoId=${schoolInfoId}`, feeDetails);
  }

  deleteFeeDetail(id) {
    return this.http.delete<any>(`${environment.apiUrl}/api/fee-details/${id}`);
  }
}
