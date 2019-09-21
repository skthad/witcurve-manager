import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {AuthenticationService} from './auth.service';

import * as moment from 'moment';
import {of} from 'rxjs';

@Injectable()
export class StudentService {
  uc;
  schoolInfoId;

  constructor(private http: HttpClient, private authService: AuthenticationService) {
    this.uc = authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
  }

  getStudentInfoById(id) {
    return this.http.get<any>(`${environment.apiUrl}/api/students/${id}`);
  }

  getStudentStandardById(id) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-standard/students/${id}`);
  }

  createStudent(studentInfo) {
    return this.http.post<any>(`${environment.apiUrl}/api/students`, studentInfo);
  }

  updateStudent(studentInfo) {
    return this.http.put<any>(`${environment.apiUrl}/api/students`, studentInfo);
  }

  deleteStudentById(id) {
    return this.http.delete(`${environment.apiUrl}/api/students/${id}`);
  }

  reActivateStudentById(id) {
    return this.http.patch(`${environment.apiUrl}/api/students/${id}/activate`, {});
  }

  getStudentStandardListBySchoolInfoId() {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get<any>(`${environment.apiUrl}/api/student-standard/school-info/${schoolInfoId}`);
  }

  getUnallocatedStudentsBySchoolInfoId() {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get<any>(`${environment.apiUrl}/api/students/school-info/${schoolInfoId}`);
  }

  getStudentStandardListByStaffId(staffId) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-standard/staff/${staffId}`);
  }

  getStudentStandardByGradeAndStaffId(staffId, grade) {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get(`${environment.apiUrl}/api/student-standard/staff/${staffId}?grade=${grade}`);
  }

  getStudentStandardByStandardAndStaffId(staffId, standardId) {
    return this.http.get(`${environment.apiUrl}/api/student-standard/staff/${staffId}?standardId=${standardId}`);
  }

  getDeactivatedStudentsBySchooInfolId() {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get(`${environment.apiUrl}/api/students/school-info/${schoolInfoId}?activated=false`);
  }

  getStudentAttendanceForfullYearById(id) {
    const toDate = moment().format('YYYY-MM-DD');
    const fromDate = moment().subtract(396, 'days').format('YYYY-MM-DD');
    return this.http.get<any>(`${environment.apiUrl}/api/events/attendance?fromDate=${fromDate}&toDate=${toDate}&studentId=${id}`);
  }

  getStudentCoursesById(id) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-teacher/students/${id}`);
  }

  getStudentLeaveLettersById(id) {
    // @ts-ignore
    return this.http.get<any>(`${environment.apiUrl}/api/leave-application?fromDate=${this.uc.currentSessionStartDate}&toDate=${this.uc.currentSessionEndDate}&studentId=${id}`);
  }

  getActivityLog(id, io, type) {
    if (io === 'inbox') {
      return this.http.get<any>(`${environment.apiUrl}/api/message-thread/user/${id}/inbox?type=${type}`);
    } else {
      return this.http.get<any>(`${environment.apiUrl}/api/message-thread/user/${id}/outbox?type=${type}`);
    }
  }

  getAttendanceByClassId(date, stdId) {
    const uc = this.authService.getUserContext();
    const scId = uc.currentAcademicSession.schoolInfo.id;
    const toDate = moment(date).format('YYYY-MM-DD');
    const fromDate = moment(date).subtract(10, 'days').format('YYYY-MM-DD');
    return this.http.get<any>(`${environment.apiUrl}/api/events/attendance?fromDate=${fromDate}&toDate=${toDate}&standardId=${stdId}`);
  }

  getAttendanceByDateClassId(date, stdId) {
    const uc = this.authService.getUserContext();
    const scId = uc.currentAcademicSession.schoolInfo.id;
    const toDate = moment(date).format('YYYY-MM-DD');
    const fromDate = moment(date).format('YYYY-MM-DD');
    return this.http.get<any>(`${environment.apiUrl}/api/events/attendance?fromDate=${fromDate}&toDate=${toDate}&standardId=${stdId}`);
  }

  getTodaysAttendanceByClassId(stdId) {
    const uc = this.authService.getUserContext();
    const scId = uc.currentAcademicSession.schoolInfo.id;
    const toDate = moment().format('YYYY-MM-DD');
    const fromDate = moment().format('YYYY-MM-DD');

    return this.http.get<any>(`${environment.apiUrl}/api/events/attendance?fromDate=${fromDate}&toDate=${toDate}&standardId=${stdId}`);
  }

  getStudentByStandardId(stdId) {
    return this.http.get<any>(`${environment.apiUrl}/api/students/standards/${stdId}`);
  }

  getStudentByStandardIdAndCourseId(stdId, courseId) {
    return this.http.get<any>(`${environment.apiUrl}/api/students/standards/${stdId}?courseId=${courseId}`);
  }

  takeAttendance(attData) {
    return this.http.post<any>(`${environment.apiUrl}/api/events?schoolInfoId=${this.schoolInfoId}`, attData);
  }

  updateAttendance(attData) {
    return this.http.put<any>(`${environment.apiUrl}/api/events?schoolInfoId=${this.schoolInfoId}`, attData);
  }

  getAllPendingStudentLeaveLettersforStandard(standardId) {
    const uc = this.authService.getUserContext();
    const scId = uc.currentAcademicSession.schoolInfo.id;
    const toDate = moment(this.uc.currentSessionEndDate).format('YYYY-MM-DD');
    const fromDate = moment(this.uc.currentSessionStartDate).format('YYYY-MM-DD');

    // @ts-ignore
    return this.http.get
    (`${environment.apiUrl}/api/leave-application?fromDate=${fromDate}&toDate=${toDate}&status=PENDING&standardId=${standardId}`);
  }

  getAllApprovedStudentLeaveLettersforStandard(standardId) {
    const uc = this.authService.getUserContext();
    const scId = uc.currentAcademicSession.schoolInfo.id;
    const toDate = moment(this.uc.currentSessionEndDate).format('YYYY-MM-DD');
    const fromDate = moment(this.uc.currentSessionStartDate).format('YYYY-MM-DD');

    // @ts-ignore
    return this.http.get
    (`${environment.apiUrl}/api/leave-application?fromDate=${fromDate}&toDate=${toDate}&status=APPROVED&standardId=${standardId}`);
  }

  getAllDeclinedStudentLeaveLettersforStandard(standardId) {
    const uc = this.authService.getUserContext();
    const scId = uc.currentAcademicSession.schoolInfo.id;
    const toDate = moment(this.uc.currentSessionEndDate).format('YYYY-MM-DD');
    const fromDate = moment(this.uc.currentSessionStartDate).format('YYYY-MM-DD');

    // @ts-ignore
    return this.http.get
    (`${environment.apiUrl}/api/leave-application?fromDate=${fromDate}&toDate=${toDate}&status=DECLINED&standardId=${standardId}`);
  }

  approveDeclineLeaveRequest(leaveReq) {
    const uc = this.authService.getUserContext();
    const staffId = uc.currentUser.staffDTO.id;
    return this.http
      .patch(`${environment.apiUrl}/api/leave-application/${leaveReq.id}?staffId=${staffId}&status=${leaveReq.status}`, null);
  }

  createUpdateStudentStandard(ss) {
    const uc = this.authService.getUserContext();
    ss.sessionId = uc.currentAcademicSession.id;
    return this.http.post(`${environment.apiUrl}/api/student-standard`, ss);
  }

  getStudentStandardByGrade(grade) {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get(`${environment.apiUrl}/api/student-standard/school-info/${schoolInfoId}?grade=${grade}`);
  }

  getStudentStandardByStandard(standardId) {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get(`${environment.apiUrl}/api/student-standard/school-info/${schoolInfoId}?standardId=${standardId}`);
  }

  studentBulkImport(formData: FormData, schoolInfoId) {
    return this.http.post(`${environment.apiUrl}/api/bulk-import/schoolInfo/${schoolInfoId}?type=student`, formData);
  }

  isTodayHoliday() {
    const uc = this.authService.getUserContext();
    const holidayList = uc.holidayList;
    const currentDate = moment(new Date());
    for (const hd of holidayList) {
      const st = moment(hd.date, 'YYYY-MM-DD');
      const nd = moment(hd.endDate, 'YYYY-MM-DD').add(1, 'd');
      console.log(st, nd);
      if (currentDate.isBetween(st, nd)) {
        return true;
      }
    }
    return false;
  }

  updateStudentCourse(studentCourses) {
    return this.http.post(`${environment.apiUrl}/api/student-course`, studentCourses);
  }

  getStudentCoursesByStudentId(studentId) {
    return this.http.get(`${environment.apiUrl}/api/student-course/selective/student/${studentId}`);
  }

  getStudentCoursesByStandardId(standardId) {
    return this.http.get(`${environment.apiUrl}/api/student-course/selective/standard/${standardId}`);
  }

  deactivateStudentCourseByIds(studentCourseIds) {
    if (studentCourseIds.length > 0) {
      return this.http.delete(`${environment.apiUrl}/api/student-course?ids=${studentCourseIds.join(',')}`);
    } else {
      return of('nothing to deactivate');
    }
  }
}
