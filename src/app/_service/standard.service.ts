import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import { throwError } from 'rxjs';
import { AuthenticationService } from './auth.service';

@Injectable()
export class StandardService {
  uc: any;
  schoolInfoId: any;
  constructor(private http: HttpClient, private authService: AuthenticationService) { 
    this.uc = authService.getUserContext();
    if (this.uc) {
      this.schoolInfoId = this.uc.currentAcademicSession.schoolInfo.id;
    }
  }

  updateStandard(standard) {
    return this.http.put<any>(`${environment.apiUrl}/api/standards`, standard);
  }

  addNewStandard(standard) {
    return this.http.post<any>(`${environment.apiUrl}/api/standards`, standard);
  }

  deleteStandard(standardId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/standards/${standardId}`);
  }

  createGSDs(gsds: any[]) {
    return this.http.post<any>(`${environment.apiUrl}/api/general-slot-details`, gsds);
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
    return this.http.post<any>(`${environment.apiUrl}/api/slot-course-details`, scd);
  }

  updateSCD(scd) {
    return this.http.put<any>(`${environment.apiUrl}/api/slot-course-details`, scd);
  }

  getCourseTeacherByStandardId(standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-teacher/standards/${standardId}`);
  }

  getActiveCoursTeachersByStandardId(standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-teacher/standards/${standardId}/?active=true`);
  }

  getCourseTeacherSuggestions(gsdId, dayOfWeek) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-teacher/suggestion?gsdId=${gsdId}&dayOfWeek=${dayOfWeek}`);
  }

  updateCourseTeacher(courseTeacher) {
    return this.http.put<any>(`${environment.apiUrl}/api/course-teacher`, courseTeacher);
  }

  activeOrDeactiveCourseTeacher(courseTeacherId, status) {
    return this.http.put<any>(`${environment.apiUrl}/api/course-teacher/${courseTeacherId}?active=${status}`, null);
  }

  addCourseTeacher(courseTeacher) {
    return this.http.post<any>(`${environment.apiUrl}/api/course-teacher`, courseTeacher);
  }

  createCourseTeacher(courseTeacher) {
    return this.http.post<any>(`${environment.apiUrl}/api/course-teacher`, courseTeacher);
  }

  getStandardById(standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/${standardId}`);
  }

  getStandardListBySchoolId(schoolInfoId = this.schoolInfoId) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/school-info/${schoolInfoId}`);
  }

  deleteCourseTeacher(courseTeacherId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/course-teacher/${courseTeacherId}`);
  }

  getAllStandardsWithUnassignedSlots(schoolInfoId) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/school-info/${schoolInfoId}?slotAssigned=false`);
  }

  getAllStandardsWithAssignedSlots(schoolInfoId) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/school-info/${schoolInfoId}?slotAssigned=true`);
  }
}
