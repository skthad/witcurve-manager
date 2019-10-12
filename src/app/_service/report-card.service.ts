import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {catchError, map} from 'rxjs/operators';
import {throwError} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportCardService {

  constructor(private http: HttpClient) { }

  getReportCardByExamAndGrade(examId, grade) {
    return this.http.get(`${environment.apiUrl}/api/report-card/exam/${examId}?grade=${grade}`);
  }

  createOrUpdateReportCard(reportCard) {
    return this.http.post(`${environment.apiUrl}/api/report-card`, reportCard);
  }

  getNonScholasticCourseForReportCard(examId, grade) {
    return this.http
      .get(`${environment.apiUrl}/api/courses/exam/${examId}/grades/${grade}?courseType=NON_SCHOLASTIC`);
  }

  getScholasticCourseForReportCard(examId, grade) {
    return this.http
      .get(`${environment.apiUrl}/api/courses/exam/${examId}/grades/${grade}?courseType=SCHOLASTIC`);
  }

  reportCardPDFPreview(data) {
    return this.http.post(`${environment.apiUrl}/api/report-card/preview`, data, {responseType: 'blob'}).pipe(
      map((res) => {
        return new Blob([res], {type: 'application/pdf'});
      }), catchError( error => {
        return throwError( 'Something went wrong!' );
      }));
  }

  reportCardHTMLPreview(data) {
    return this.http.post(`${environment.apiUrl}/api/report-card/template-html`, data, {responseType: 'blob'}).pipe(
      map((res) => {
        return new Blob([res], {type: 'text/html'});
      }), catchError( error => {
        return throwError( 'Something went wrong!' );
      }));
  }

  getReportCardGradingScale(examId) {
    return this.http.get(`${environment.apiUrl}/api/report-card/grade-details/exam/${examId}?configType=GRADING_SCALE`);
  }

  getReportCardGradingScaleColor(examId) {
    return this.http.get(`${environment.apiUrl}/api/report-card/grade-details/exam/${examId}?configType=GRADING_SCALE_COLOR`);
  }

  getSchoolPrimaryColor(schoolInfoId) {
    return this.http.get(`${environment.apiUrl}/api/config-settings/schools/${schoolInfoId}?configTypes=SCHOOL_PRIMARY_COLOR`);
  }

  getReportCardPreviewByReportCardAndStandard(reportCardId, standardId, page, size, html) {
    // tslint:disable-next-line:max-line-length
    return this.http.get(`${environment.apiUrl}/api/report-card/${reportCardId}/preview?standardId=${standardId}&page=${page}&size=${size}&${html ? 'type=html' : ''}`);
  }

  generateStandardReport(reportCardId, standardId) {
    return this.http
      .post(`${environment.apiUrl}/api/standard-report/generate?reportCardId=${reportCardId}&standardId=${standardId}`, null);
  }

  getStandardReportByExamIdAndGradeId(examId, grade) {
    return this.http.get(`${environment.apiUrl}/api/standard-report/exam/${examId}?grade=${grade}`);
  }
}


