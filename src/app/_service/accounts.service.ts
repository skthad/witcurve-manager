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

  getAcademicSessionsBySchoolInfo(schoolInfoId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/academic-session/school-info/${schoolInfoId}`);
  }

  getStandardListBySchoolInfoId(schoolInfoId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/school-info/${schoolInfoId}`);
  }

  getFeeTypesBySchoolInfoId(schoolInfoId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/fee-details/school-info/${schoolInfoId}?type=FEE_TYPE`);
  }

  getFeeDescriptionsBySchoolInfoId(schoolInfoId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/fee-details/school-info/${schoolInfoId}?type=FEE_DESCRIPTION`);
  }

  getByAcademicSessionIdAndGrade(selectedYearId: any, selectedGrade: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/session-fee-structure/academic-session/${selectedYearId}/grade/${selectedGrade}`);
  }

  saveOrUpdate(selectedGrade: any, selectedYearId: any, data: any) {
    return this.http.post<any>(`${environment.apiUrl}/api/session-fee-structure?grade=${selectedGrade}&sessionId=${selectedYearId}`, data);
  }

  getStudentsByStandardId(standardId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/students/standards/${standardId}`);
  }
  getSFSByStandardIdAndSessionId(standardId: any, sessionId: number) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-fee-structure/standards/${standardId}/academic-session/${sessionId}`);
  }
}
