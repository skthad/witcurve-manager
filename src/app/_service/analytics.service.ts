import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {

  constructor(private http: HttpClient) { }

  getSectionPerformanceForExam(examId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/analytics/student/section?examId=${examId}`);
  }
}
