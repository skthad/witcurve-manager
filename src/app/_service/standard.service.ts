import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';

import { environment } from '../../environments/environment';

@Injectable()
export class StandardService {
  constructor(private http: HttpClient) { }

  updateStandard(standard) {
    return this.http.put<any>(`${environment.apiUrl}/api/standards`, standard)
      .pipe(map(res => {
        return res;
      }));
  }

  addNewStandard(standard) {
    return this.http.post<any>(`${environment.apiUrl}/api/standards`, standard)
      .pipe(map(res => {
        return res;
      }));
  }

  deleteStandard(standardId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/standards/${standardId}`)
      .pipe(map(res => {
        return res;
      }));
  }

  createGSDs(gsds: any[]) {
    return this.http.post<any>(`${environment.apiUrl}/api/general-slot-details`, gsds)
      .pipe(map(res => {
        return res;
      }));
  }

  deactiveGSDsByStandardId(standardId) {
    return this.http.put<any>(`${environment.apiUrl}/api/general-slot-details/deactivate?standardIds=${standardId}`);
  }

  getActiveGSDsByStandardId(standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/general-slot-details/standards/${standardId}?status=ACTIVE`);
  }

  /*get general slot details*/
  getSCDByStandardId(standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/slot-course-details/standards/${standardId}`);
  }

  getCourseTeacherByStandardId(standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-teacher/standards/${standardId}`);
  }

  updateCourseTeacher(courseTeacher) {
    return this.http.put<any>(`${environment.apiUrl}/api/course-teacher`, courseTeacher)
      .pipe(map(res => {
        return res;
      }));
  }

  addCourseTeacher(courseTeacher) {
    return this.http.post<any>(`${environment.apiUrl}/api/course-teacher`, courseTeacher)
      .pipe(map(res => {
        return res;
      }));
  }

  createCourseTeacher(courseTeacher) {
    return this.http.post<any>(`${environment.apiUrl}/api/course-teacher`, courseTeacher)
      .pipe(map(res => {
        return res;
      }));
  }

  getStandardListBySchoolId(schoolId = 1) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/school-info/${schoolId}`);
  }

  deleteCourseTeacher(courseTeacherId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/course-teacher/${courseTeacherId}`)
      .pipe(map(res => {
        return res;
      }));
  }

  getAllStandardsWithUnassignedSlots(schoolInfoId) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/school-info/${schoolInfoId}?slotAssigned=false`);
  }

  getAllStandardsWithAssignedSlots(schoolInfoId) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/school-info/${schoolInfoId}?slotAssigned=true`);
  }
}
