import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {AuthenticationService} from './auth.service';

@Injectable()
export class SyllabusService {
  uc;
  schoolInfoId;

  constructor(
    private http: HttpClient,
    private authService: AuthenticationService
  ) {
    this.uc = authService.getUserContext();
    this.schoolInfoId = this.uc.currentAcademicSession.schoolInfo.id;
  }

  getCoursesBySchoolInfoIdandGrade(grade: string) {
    return this.http.get<any>(`${environment.apiUrl}/api/courses/school-info/${this.schoolInfoId}/grades/${grade}`);
  }

  getCourseContentByCourseId(cid) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-content/courses/${cid}`);
  }

  createOrUpdateTopicsForCourse(topic, cid) {
    return this.http.post<any>(`${environment.apiUrl}/api/course-content/courses/${cid}`, topic);
  }

  deleteSubTopic(topicId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/course-content/${topicId}`);
  }
}
