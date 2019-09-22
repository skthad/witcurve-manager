import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {AuthenticationService} from './auth.service';
import {AuthoritiesService} from './authorities.service';

@Injectable()
export class SyllabusService {
  uc;
  schoolInfoId;

  constructor(
    private http: HttpClient,
    private authService: AuthenticationService,
    private authoritiesService: AuthoritiesService
  ) {
    this.uc = authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
  }

  getCoursesBySchoolInfoIdandGrade(grade: string) {
    return this.http.get<any>(`${environment.apiUrl}/api/courses/school-info/${this.schoolInfoId}/grades/${grade}`);
  }

  getCoursesBySchoolInfoIdandGradeAndCourseType(grade: string, courseType: string) {
    return this.http.get<any>(`${environment.apiUrl}/api/courses/school-info/${this.schoolInfoId}/grades/${grade}?courseType=${courseType}`);
  }

  getCourseContentByCourseId(cid) {
    // const admin = this.authoritiesService.isCurriculumSetupManager() ? 'true' : 'false';
    const admin = 'true';
    return this.http.get<any>(`${environment.apiUrl}/api/course-content/courses/${cid}`, {params : {admin}});
  }

  getAllCourseContentByCourseId(cid) {
    const admin = 'true';
    return this.http.get<any>(`${environment.apiUrl}/api/course-content/courses/${cid}`, {params : {admin}});
  }

  getCourseContentsByCourseForATeacher(cid) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-content/courses/${cid}`);
  }

  getCourseContentsByEcdId(cid) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-content/ecd/${cid}`);
  }

  getCourse(courseId) {
    return this.http.get<any>(`${environment.apiUrl}/api/courses/` + courseId);
  }


  createOrUpdateTopicsForCourse(topic, cid) {
    return this.http.post<any>(`${environment.apiUrl}/api/course-content/courses/${cid}`, topic);
  }

  deleteTopic(topicId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/course-content/${topicId}`);
  }
}
