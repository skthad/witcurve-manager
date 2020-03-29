import {Injectable} from '@angular/core';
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

  getSurveyFormForStaff(staffId) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-forms/staff/${staffId}`);
  }

  updateForm(data: any) {
    return this.http.put<any>(`${environment.apiUrl}/api/survey-forms`, data);
  }

  updateSurveyFormStatus(formId: number, status) {
    return this.http.patch<any>(`${environment.apiUrl}/api/survey-forms/${formId}?status=${status}`, {});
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
  getFormSummary(formId: number) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-forms/form-summary/${formId}`);
  }

  // To get questions in sections
  getQuestionsByFormId(formId: number) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-questions/survey-forms/${formId}`);
  }

  // To get questions in sections
  getAnswersByFormId(formId: number, userId) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-answers/survey-forms/${formId}/user/${userId}`);
  }

  getQuestionsBySectionId(sectionId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-questions/survey-sections/${sectionId}`);
  }

  deleteQuestionById(questionId: number) {
    return this.http.delete<any>(`${environment.apiUrl}/api/survey-questions/${questionId}`);
  }

  saveQuestion(id: number , data: any) {
    return this.http.post<any>(`${environment.apiUrl}/api/survey-questions?sectionId=${id}`, data);
  }

  updateQuestion(sectionId: number, data) {
    return this.http.put<any>(`${environment.apiUrl}/api/survey-questions?sectionId=${sectionId}`, data);
  }

  getSurveySumissionWithAnswersByFormId(formId: number, page: number = 0, size: number = 1) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-submissions/survey-summary/survey-form/${formId}?page=${page}&size=${size}`);
  }

  getSurveyQuestionsBySectionId(sectionId) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-questions/survey-sections/${sectionId}`);
  }

  getByFormId(formId) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-questions/survey-forms/${formId}`);
  }

  getSurveyAnswersBySectionIdandUserId(sectionId: number, userId: number) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-answers/survey-sections/${sectionId}/user/${userId}`);
  }

  saveAnswer(userId, data) {
    return this.http.post<any>(`${environment.apiUrl}/api/survey-answers?userId=${userId}`, data);
  }

  createSubmissionRecord(data) {
    return this.http.post<any>(`${environment.apiUrl}/api/survey-submissions`, data);
  }

  getStandardListBySchoolInfoId(schoolId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/school-info/${schoolId}`);
  }
}
