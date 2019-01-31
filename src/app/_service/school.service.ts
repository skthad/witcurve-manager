import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';

import { environment } from '../../environments/environment';

@Injectable()
export class SchoolService {
  constructor(private http: HttpClient) { }

  getStandardListBySchoolId(schoolId = 1) {
    return this.http.get<any>(`${environment.apiUrl}/api/standard/school-info/${schoolId}`);
  }

  updateStandard(standard) {
    return this.http.put<any>(`${environment.apiUrl}/api/standard`, standard)
      .pipe(map(res => {
        return res;
      }));
  }

  addNewStandard(standard) {
    return this.http.post<any>(`${environment.apiUrl}/api/standard`, standard)
      .pipe(map(res => {
        return res;
      }));
  }

  deleteStandard(standardId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/standard/${standardId}`)
      .pipe(map(res => {
        return res;
      }));
  }

  createExam(body) {
    return this.http.post<any>(`${environment.apiUrl}/api/exams`, body);
  }

  getCourseBySchoolInfoAndGrade(grade, schoolId = 1) {
    return this.http.get<any>(`${environment.apiUrl}/api/course/school-info/${schoolId}/grade/${grade}`);
  }

  createExamSlots(body) {
    return this.http.post<any>(`${environment.apiUrl}/api/general-slot-details?exam=true`, body);
  }

  createExamCourseDetails(body, examId) {
    return this.http.post<any>(`${environment.apiUrl}/api/exam-course-details/exams/${examId}`, body);
  }

  updateExamCourseDetails(body, examId) {
    return this.http.put<any>(`${environment.apiUrl}/api/exam-course-details/exams/${examId}`, body);
  }
}
