import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';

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
}


