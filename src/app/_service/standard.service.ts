import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import { throwError } from 'rxjs';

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
      .pipe(catchError(this.handleError));
  }

  handleError(error: HttpErrorResponse, data) {
    console.log('in handle');
    if (error.error) {
      console.log(error.error.message);
    }
    console.log(error);
    console.log(data);
    return throwError(
      error);
  }

  createGSDs(gsds: any[]) {
    return this.http.post<any>(`${environment.apiUrl}/api/general-slot-details`, gsds)
      .pipe(map(res => {
        return res;
      }));
  }

  deactiveGSDsByStandardId(standardId) {
    return this.http.put<any>(`${environment.apiUrl}/api/general-slot-details/deactivate?standardIds=${standardId}`, null);
  }

  getActiveGSDsByStandardId(standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/general-slot-details/standards/${standardId}?status=ACTIVE`);
  }

  getSCDByStandardId(standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/slot-course-details/standards/${standardId}`);
  }

  createSCD(scd) {
    return this.http.post<any>(`${environment.apiUrl}/api/slot-course-details`, scd).pipe(map(res => {
      return res;
    }));
  }

  updateSCD(scd) {
    return this.http.put<any>(`${environment.apiUrl}/api/slot-course-details`, scd).pipe(map(res => {
      return res;
    }));
  }

  getCourseTeacherByStandardId(standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-teacher/standards/${standardId}`);
  }

  getCourseTeacherSuggestions(gsdId, dayOfWeek) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-teacher/suggestion?gsdId=${gsdId}&dayOfWeek=${dayOfWeek}`);
  }

  updateCourseTeacher(courseTeacher) {
    return this.http.put<any>(`${environment.apiUrl}/api/course-teacher`, courseTeacher)
      .pipe(map(res => {
        return res;
      }));
  }

  activeOrDeactiveCourseTeacher(courseTeacherId, status) {
    return this.http.put<any>(`${environment.apiUrl}/api/course-teacher/${courseTeacherId}?active=${status}`, null)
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

  getStandardById(standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/${standardId}`);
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
