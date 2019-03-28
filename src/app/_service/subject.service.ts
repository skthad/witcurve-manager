import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {map} from 'rxjs/operators';

@Injectable()
export class SubjectService {
  constructor(private http: HttpClient) { }

  searchMasterSubject(masterSubject) {
    return this.http.get<any>(`${environment.apiUrl}/api/master-subject?like=${masterSubject}`);
  }

  getCoursesBySchoolInfoAndGrade(schoolInfo: number, grade: string) {
    return this.http.get<any>(`${environment.apiUrl}/api/courses/school-info/${schoolInfo}/grades/${grade}`);
  }

  createMasterSubject(masterSubject) {
    return this.http.post<any>(`${environment.apiUrl}/api/master-subject`, masterSubject);
  }

  createCourse(course) {
    return this.http.post<any>(`${environment.apiUrl}/api/courses`, course);
  }

  updateCourse(course) {
    return this.http.put<any>(`${environment.apiUrl}/api/courses`, course);
  }

  deleteCourse(courseId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/courses/${courseId}`);
  }
}
