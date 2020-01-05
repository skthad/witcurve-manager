import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {AuthenticationService} from './auth.service';

import * as moment from 'moment';
import {catchError, map} from 'rxjs/operators';
import {Observable, of} from 'rxjs';
import {GlobalService} from './global.service';

@Injectable()
export class StaffService {
  uc;
  schoolInfoId;

  constructor(private http: HttpClient, private authService: AuthenticationService) {
    this.uc = authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
  }

  getStaffListBySchoolInfoId() {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get<any>(`${environment.apiUrl}/api/staff/school-info/${schoolInfoId}`);
  }

  getActiveTeachingStaffListBySchoolInfoId() {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get<any>(`${environment.apiUrl}/api/staff/school-info/${schoolInfoId}?type=TEACHING`);
  }

  getDeactivatedStaffBySchoolInfoId() {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get<any>(`${environment.apiUrl}/api/staff/school-info/${schoolInfoId}?activated=false`);
  }

  getStandardListByTeacherId(staffId) {
    return this.http.get<any>(`${environment.apiUrl}/api/standards/teachers/${staffId}`);
  }

  getStaffListBySchoolInfoAndGrade(schoolInfoId, grade) {
    return this.http.get<any>(`${environment.apiUrl}/api/staff-eligibility/school-info/${schoolInfoId}?grade=${grade}`);
  }

  getStaffDetailById(id) {
    return this.http.get<any>(`${environment.apiUrl}/api/staff/${id}`);
  }

  deleteStaffById(id) {
    return this.http.delete(`${environment.apiUrl}/api/staff/${id}`);
  }

  reActivateStaffById(id) {
    return this.http.patch(`${environment.apiUrl}/api/staff/${id}/activate`, {});
  }

  getStaffAttendanceForfullYearById(id) {
    const toDate = moment().format('YYYY-MM-DD');
    const fromDate = moment().subtract(396, 'days').format('YYYY-MM-DD');
    return this.http.get<any>(`${environment.apiUrl}/api/events/attendance?fromDate=${fromDate}&toDate=${toDate}&staffId=${id}`);
  }

  getStaffAttendanceById(id) {
    const toDate = moment().format('YYYY-MM-DD');
    const fromDate = moment().subtract(30, 'days').format('YYYY-MM-DD');
    return this.http.get<any>(`${environment.apiUrl}/api/events/attendance?fromDate=${fromDate}&toDate=${toDate}&staffId=${id}`);
  }

  getStaffPayrollById(id) {
    return this.http.get<any>(`${environment.apiUrl}/api/payroll-details/staff/${id}`);
  }

  createStaffPayroll(pd) {
    return this.http.post<any>(`${environment.apiUrl}/api/payroll-details`, pd);
  }

  createStaff(staff) {
    return this.http.post<any>(`${environment.apiUrl}/api/staff`, staff);
  }

  updateStaff(staff) {
    return this.http.put<any>(`${environment.apiUrl}/api/staff`, staff);
  }

  getResponsibilitiesByStaffId(id) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-teacher/teachers/${id}`);
  }

  getLeaveLettersByStaffId(id) {
    // @ts-ignore
    return this.http.get<any>(`${environment.apiUrl}/api/leave-application?fromDate=${this.uc.currentSessionStartDate}&toDate=${this.uc.currentSessionEndDate}&staffId=${id}`);
  }

  getLeaveCount(fromDate, toDate) {
    fromDate = moment(fromDate).format('YYYY-MM-DD');
    toDate = moment(toDate).format('YYYY-MM-DD');
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    const isSaturdayWorking = false; // change latter
    return this.http.get<any>(`${environment.apiUrl}/api/leave-application/leave-count/?` +
      `fromDate=${fromDate}&toDate=${toDate}&schoolInfoId=${schoolInfoId}&isSaturdayWorking=${isSaturdayWorking}`);
  }

  getAttendanceForSchoolInfo(date) {
    const toDate = moment(date).format('YYYY-MM-DD');
    const fromDate = moment(date).subtract(10, 'days').format('YYYY-MM-DD');
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get<any>
    (`${environment.apiUrl}/api/events/attendance?fromDate=${fromDate}&toDate=${toDate}&schoolInfoId=${schoolInfoId}`);
  }

  getAttendanceForSchoolInfoInDateRange(stDate, ndDate) {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get<any>(`${environment.apiUrl}/api/events/attendance?fromDate=${stDate}&toDate=${ndDate}&schoolInfoId=${schoolInfoId}`);
  }

  getTodaysAttendance() {
    const toDate = moment().format('YYYY-MM-DD');
    const fromDate = moment().format('YYYY-MM-DD');
    const schoolInfoId = localStorage.getItem('schoolInfoId');

    return this.http.get<any>(`${environment.apiUrl}/api/events/attendance?fromDate=${fromDate}&toDate=${toDate}&schoolInfoId=${schoolInfoId}`);
  }

  takeAttendance(attData) {
    return this.http.post<any>(`${environment.apiUrl}/api/events?schoolInfoId=${this.schoolInfoId}`, attData);
  }

  updateAttendance(attData) {
    return this.http.put<any>(`${environment.apiUrl}/api/events?schoolInfoId=${this.schoolInfoId}`, attData);
  }

  getPayrollForAllStaffsBySchoolInfoId(payrollId) {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get(`${environment.apiUrl}/api/payrolls/school-info/${schoolInfoId}/payroll-cycle/${payrollId}`);
  }

  generatePayrollForStaff(payroll) {
    return this.http.post(`${environment.apiUrl}/api/payrolls`, payroll);
  }

  getStaffLeaveLetters() {
    const uc = this.authService.getUserContext();
    const toDate = moment(this.uc.currentSessionEndDate).format('YYYY-MM-DD');
    const fromDate = moment(this.uc.currentSessionStartDate).format('YYYY-MM-DD');
    const staffId = uc.currentUser.staffDTO.id;

    return this.http
      .get(`${environment.apiUrl}/api/leave-application?fromDate=${fromDate}&toDate=${toDate}&staffId=${staffId}`);
  }

  submitStaffLeaveApplication(fromDate, toDate, reason, description) {
    const uc = this.authService.getUserContext();
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    const requestBody = {
      appliedStaffId: uc.currentUser.staffDTO.id,
      fromLeaveDate: moment(fromDate).format('YYYY-MM-DD'),
      toLeaveDate: moment(toDate).format('YYYY-MM-DD'),
      type: 'STAFF',
      reason: reason,
      description: description,
      schoolInfoId: schoolInfoId
    };

    return this.http
      .post(`${environment.apiUrl}/api/leave-application`, requestBody);
  }

  getAllPendingStaffLeaveLetters() {
    const uc = this.authService.getUserContext();
    const toDate = moment(this.uc.currentSessionEndDate).format('YYYY-MM-DD');
    const fromDate = moment(this.uc.currentSessionStartDate).format('YYYY-MM-DD');
    const schoolInfoId = localStorage.getItem('schoolInfoId');

    return this.http
      .get(`${environment.apiUrl}/api/leave-application?fromDate=${fromDate}&toDate=${toDate}&schoolInfoId=${schoolInfoId}&status=PENDING`);
  }

  getAllApprovedStaffLeaveLetters() {
    const uc = this.authService.getUserContext();
    const toDate = moment(this.uc.currentSessionEndDate).format('YYYY-MM-DD');
    const fromDate = moment(this.uc.currentSessionStartDate).format('YYYY-MM-DD');
    const schoolInfoId = localStorage.getItem('schoolInfoId');

    return this.http
      .get(`${environment.apiUrl}/api/leave-application?fromDate=${fromDate}&toDate=${toDate}&schoolInfoId=${schoolInfoId}&status=APPROVED`);
  }

  getAllDeclinedStaffLeaveLetters() {
    const uc = this.authService.getUserContext();
    const toDate = moment(this.uc.currentSessionEndDate).format('YYYY-MM-DD');
    const fromDate = moment(this.uc.currentSessionStartDate).format('YYYY-MM-DD');
    const schoolInfoId = localStorage.getItem('schoolInfoId');

    return this.http
      .get(`${environment.apiUrl}/api/leave-application?fromDate=${fromDate}&toDate=${toDate}&schoolInfoId=${schoolInfoId}&status=DECLINED`);
  }

  approveDeclineLeaveRequest(leaveReq) {
    return this.http.patch(`${environment.apiUrl}/api/leave-application/${leaveReq.id}?status=${leaveReq.status}`, null);
  }

  getTeacherSlotCourseDetail(id) {
    return this.http.get<any>(`${environment.apiUrl}/api/slot-course-details/teachers/${id}`);
  }

  getSubstituteTeacher(gsdId, teacherId) {
    const currDate = moment().format('YYYY-MM-DD');
    return this.http.get(`${environment.apiUrl}/api/substitutions?teacherId=${teacherId}&gsdId=${gsdId}&date=${currDate}`);
  }

  getSubstituteSuggestions(scdId) {
    const currDate = moment().format('YYYY-MM-DD');
    return this.http.get(`${environment.apiUrl}/api/substitutions/suggestions?scdId=${scdId}&date=${currDate}`);
  }

  setSubstituteTeacher(sub) {
    return this.http.post(`${environment.apiUrl}/api/substitutions`, sub);
  }

  getCourseBySchoolInfoAndGrade(grade: string, scInfoId) {
    const schoolInfoId = scInfoId ? scInfoId : localStorage.getItem('schoolInfoId');
    return this.http.get<any>(`${environment.apiUrl}/api/courses/school-info/${schoolInfoId}/grades/${grade}`);
  }

  createExamSlots(body) {
    return this.http.post<any>(`${environment.apiUrl}/api/general-slot-details?exam=true`, body);
  }

  createExamCourseDetails(body, examId) {
    return this.http.post<any>(`${environment.apiUrl}/api/exam-course-details/exams/${examId}`, body);
  }

  updateExamCourseDetails(body, examId) {
    return this.http.put<any>(`${environment.apiUrl}/api/exam-course-details/exams/${examId}`, body);
  }

  getStaffEligibilityListByStaffId(id) {
    return this.http.get<any>(`${environment.apiUrl}/api/staff-eligibility/staff/${id}`);
  }

  getStaffBySchoolInfo(schoolInfoId) {
    return this.http.get<any>(`${environment.apiUrl}/api/staff-eligibility/school-info/${schoolInfoId}`);
  }

  getStaffBySchoolInfoAndSubjectAndGrade(schoolInfoId, masterSubject, grade) {
    return this.http.get<any>(`${environment.apiUrl}/api/staff-eligibility/school-info/${schoolInfoId}?subject=${masterSubject}&grade=${grade}`);
  }

  getClassTeachersBySchoolInfoId(schoolInfoId) {
    return this.http.get<any>(`${environment.apiUrl}/api/staff/school-info/${schoolInfoId}?areClassTeacher=true`);
  }

  addClassTeacher(standardId, teacherId) {
    return this.http.put<any>(`${environment.apiUrl}/api/standards/${standardId}?classTeacherId=${teacherId}`, null);
  }

  getAllMasterCourses() {
    return this.http.get<any>(`${environment.apiUrl}/api/master-subject?like=`);
  }

  createStaffElig(se) {
    return this.http.post<any>(`${environment.apiUrl}/api/staff-eligibility`, se);
  }

  updateStaffElig(se) {
    return this.http.put<any>(`${environment.apiUrl}/api/staff-eligibility`, se);
  }

  deleteStaffElig(seid) {
    return this.http.delete<any>(`${environment.apiUrl}/api/staff-eligibility/${seid}`);
  }

  getCoursesBySchoolInfoAndGrade(grade: string) {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.get<any>(`${environment.apiUrl}/api/courses/school-info/${schoolInfoId}/grades/${grade}`);
  }

  getNotices(userId, schoolInfoId, startDate, endDate, keywords = null, standardIds = null, page = null, size = null) {
    return this.http.get<any>(`${environment.apiUrl}/api/events/notices?userId=${userId}&schoolInfoId=${schoolInfoId}&startDate=${startDate}&endDate=${endDate}&keywords=${keywords}&standardIds=${standardIds}&page=${page}&size=${size}`);
  }

  getNoticesWithKeywords(userId, startDate, endDate) {
    return this.http.get<any>(`${environment.apiUrl}/api/events/notices?userId=${userId}&startDate=${startDate}&endDate=${endDate}`);
  }

  createEvents(events) {
    return this.http.post<any>(`${environment.apiUrl}/api/events?schoolInfoId=${this.schoolInfoId}`, events);
  }

  updateEvents(events) {
    return this.http.put<any>(`${environment.apiUrl}/api/events?schoolInfoId=${this.schoolInfoId}`, events);
  }

  getUpcomingEventsForStaff(staffId) {
    const date = moment(new Date()).format('YYYY-MM-DD');
    return this.http.get<any>(`${environment.apiUrl}/api/events/staff/${staffId}?eventDate=${date}&type=UPCOMING_EVENTS`);
  }

  getAllEventsOnGivenDateForSaff(staffId, date) {
    return this.http.get<any>(`${environment.apiUrl}/api/events/staff/${staffId}?eventDate=${date}&type=DAY`);
  }

  getAllTestsForStaffOnGivenDateRange(staffId, startDate, endDate) {
    return this.http.get<any>(`${environment.apiUrl}/api/events/staff/${staffId}?eventStart=${startDate}&eventEnd=${endDate}&type=TEST`);
  }

  getTestsForStandardAndCourseInDateRange(standardId, courseId, startDate, endDate) {
    return this.http.get<any>(`${environment.apiUrl}/api/events/standards/${standardId}/courses/${courseId}?eventStart=${startDate}`
      + `&eventEnd=${endDate}&type=TEST`);
  }

  getTestsForStandardAndCourseInDateRangeAndPage(staffId, standardId, courseId, startDate, endDate, page = null, size = null) {
    return this.http.get<any>(`${environment.apiUrl}/api/events/standards/${standardId}/courses/${courseId}?`
      + `&eventStart=${startDate}&eventEnd=${endDate}&type=TEST`
      + (page ? `&page=${page}` : ``) + (size ? `&size=${size}` : ``) + (staffId ? `&staffId=${staffId}` : ``));
  }

  getAssignmentsForStandardAndCourseInDateRangeAndPage(staffId, standardId, courseId, startDate, endDate, page = null, size = null) {
    return this.http.get<any>(`${environment.apiUrl}/api/events/standards/${standardId}/courses/${courseId}?`
      + `&eventStart=${startDate}&eventEnd=${endDate}&type=ASSIGNMENT`
      + (page ? `&page=${page}` : ``) + (size ? `&size=${size}` : ``) + (staffId ? `&staffId=${staffId}` : ``));
  }

  getCourseTrackByCourse(courseId, staffId) {
    return this.http.get<any>(`${environment.apiUrl}/api/courses/${courseId}/track` + (staffId ? `?staffId=${staffId}` : ``));
  }

  getDailyUpdatesForStandardAndCourse(standardId, courseId) {
    return this.http
      .get<any>(`${environment.apiUrl}/api/events/standards/${standardId}/courses/${courseId}?` +
      `eventStart=${this.uc.currentSessionStartDate}&eventEnd=${this.uc.currentSessionEndDate}&type=DAILY_UPDATE&page=0&size=2147483647`)
      .pipe(map((res) => res), catchError(e => of('error')));
  }

  getScdByTeacher(staffId) {
    return this.http.get<any>(`${environment.apiUrl}/api/slot-course-details/teachers/${staffId}`);
  }

  getScdByTeacherAndStandard(staffId, standardId) {
    return this.http.get<any>(`${environment.apiUrl}/api/slot-course-details/teachers/${staffId}?standardId=${standardId}`);
  }

  staffBulkImport(formData: FormData, schoolInfoId) {
    return this.http.post(`${environment.apiUrl}/api/bulk-import/schoolInfo/${schoolInfoId}?type=staff`, formData);
  }

  getCourseContentsByEvent(eventId) {
    return this.http.get(`${environment.apiUrl}/api/course-content/events/${eventId}`);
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

  /*--staff messages START--*/

  getCount(userId) {
    return this.http.get<any>(`${environment.apiUrl}/api/message-thread/user/${userId}/inbox/count`);
  }

  getCourseTeachersByStaffId(staffId) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-teacher/teachers/${staffId}?termId=${this.uc.currentTerm.id}`);
  }

  getActivityLogUserId(id, io, type, page = 0) {
    if (io === 'inbox') {
      return this.http.get<any>(`${environment.apiUrl}/api/message-thread/user/${id}/inbox?type=${type}&page=${page}`);
    } else {
      return this.http.get<any>(`${environment.apiUrl}/api/message-thread/user/${id}/outbox?type=${type}&page=${page}`);
    }
  }

  deleteMessage(id) {
    return this.http.delete(`${environment.apiUrl}/api/message-thread/message/${id}`);
  }

  deleteMessageThread(id) {
    return this.http.delete(`${environment.apiUrl}/api/message-thread/${id}`);
  }

  createMessageThread(messageObject) {
    return this.http.post<any>(`${environment.apiUrl}/api/message-thread`, messageObject);
  }

  getStudentStandardByStandardId (stdId) {
    return this.http.get(`${environment.apiUrl}/api/student-standard/standards/${stdId}`);
  }

  readMessageThread(id) {
    const serviceUrl = `${environment.apiUrl}/api/message-thread/read/message/${id}`;
    return this.http.patch(serviceUrl, {});
  }

  approveMeetingRequest(id) {
    const serviceUrl = `${environment.apiUrl}/api/message-thread/thread-approval/${id}?status=APPROVED`;
    return this.http.patch(serviceUrl, {});
  }

  declineMeetingRequest(id) {
    const serviceUrl = `${environment.apiUrl}/api/message-thread/thread-approval/${id}?status=DECLINED`;
    return this.http.patch(serviceUrl, {});
  }


  replyMessage(messageBody) {
    const serviceUrl = `${environment.apiUrl}/api/message-thread/reply-message`;
    return this.http.post(serviceUrl, messageBody);
  }

  getAllPeriodicTests(schoolInfoId, startDate, endDate) {
    return this.http.get(`${environment.apiUrl}/api/events/periodic-tests?schoolInfoId=${schoolInfoId}&startDate=${startDate}&endDate=${endDate}`);
  }

  getPeriodicTestsBySchoolInfoIdAndGrades(schoolInfoId, grades, startDate, endDate) {
    return this.http.get(`${environment.apiUrl}/api/events/periodic-tests?schoolInfoId=${schoolInfoId}&startDate=${startDate}&endDate=${endDate}&grades=${grades}`);
  }

  getPeriodicTests(schoolInfoId, startDate, endDate, page, size) {
    return this.http.get(`${environment.apiUrl}/api/events/periodic-tests?schoolInfoId=${schoolInfoId}&startDate=${startDate}&endDate=${endDate}&page=${page}&size=${size}`);
  }

  deletePeriodicEventsByBindinigId(bindingId) {
    return this.http.delete(`${environment.apiUrl}/api/events/periodic-tests/binding/${bindingId}`);
  }
  /*--staff messages END--*/


  getAttendanceForStaff(fromDate, toDate, staffId) {
    const serviceUrl = `${environment.apiUrl}/api/events/attendance?fromDate=${fromDate}&toDate=${toDate}&staffId=${staffId}`;
    return this.http.get<any[]>(serviceUrl);
  }

  getReportCardDesignByPeriodicTest(bindingId) {
    return this.http.get(`${environment.apiUrl}/api/report-card-designs?bindingId=${bindingId}`);
  }

  createOrUpdateReportCardTest(body, bindingId) {
    return this.http.post<any>(`${environment.apiUrl}/api/report-card-designs?bindingId=${bindingId}`, body);
  }

  deleteManualEntryReportCardDesignsByIds(ids) {
    return this.http.delete<any>(`${environment.apiUrl}/api/report-card-designs?ids=${ids}`);
  }
}
