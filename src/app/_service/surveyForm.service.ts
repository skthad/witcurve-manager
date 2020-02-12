import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';

@Injectable()
export class SurveyFormService {
  constructor(private http: HttpClient) { }

  getBySchoolInfoId(currentAcademicSessionId: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/survey-forms/school-info/${currentAcademicSessionId}?creator=SUPER_ADMIN`);
  }
}
