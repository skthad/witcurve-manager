import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';

@Injectable()
export class SurveyFormService {
  constructor(private http: HttpClient) { }

  getBySchoolInfoId(currentAcademicSessionId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-forms/school-info/${currentAcademicSessionId}?creator=SCHOOL_BOARD`);
  }

  getById(formId) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-forms/${formId}`);
  }

  createFormForAll(data) {
    return this.http.post<any>(`${environment.apiUrl}/api/survey-forms`, data);
  }

  createFormforStandards(data) {
    return this.http.post<any>(`${environment.apiUrl}/api/survey-forms`, data);
  }

  createFormForStaff(data) {
    return this.http.post<any>(`${environment.apiUrl}/api/survey-forms`, data);
  }

  createFormForAllParents(data) {
    return this.http.post<any>(`${environment.apiUrl}/api/survey-forms`, data);
  }

  updateForm(data: any) {
    return this.http.put<any>(`${environment.apiUrl}/api/survey-forms`, data);
  }

  updateSurveySection(data: any) {
    return this.http.put<any>(`${environment.apiUrl}/api/survey-forms/survey-sections`, data);
  }

  createSection(data: any) {
    return this.http.post<any>(`${environment.apiUrl}/api/survey-forms/survey-sections`, data);
  }

  deleteById(id: number) {
    return this.http.delete<any>(`${environment.apiUrl}/api/survey-forms/survey-sections/${id}`);
  }

  // To get questions in sections
  getByFormId(formId: number) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-questions/survey-forms/${formId}`);
  }

  deleteQuestionById(questionId: number) {
    return this.http.delete<any>(`${environment.apiUrl}/api/survey-questions/${questionId}`);
  }
}
