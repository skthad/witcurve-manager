import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthenticationService } from './auth.service';
import {of} from 'rxjs';

@Injectable()
export class ExamService {
  constructor(private http: HttpClient, private authService: AuthenticationService) {
  }

  getAllExamsBySchoolInfo(schoolInfoId, startDate, endDate, status: any[]) {
    return this.http.get<any>(`${environment.apiUrl}/api/exams/school-info/${schoolInfoId}?fromDate=${startDate}&endDate=${endDate}&statusList=${status}`);
  }

  getAllExamsBySchoolInfoAndGrade(schoolInfoId, grade, startDate, endDate, status = []) {
    return this.http.get<any>(`${environment.apiUrl}/api/exams/school-info/${schoolInfoId}?grade=${grade}&fromDate=${startDate}&endDate=${endDate}&statusList=${status}`);
  }

  getExamsBySchoolInfo(schoolInfoId, startDate, endDate, page, size, status = []) {
    return this.http.get<any>(`${environment.apiUrl}/api/exams/school-info/${schoolInfoId}?fromDate=${startDate}&endDate=${endDate}&page=${page}&size=${size}&statusList=${status}`);
  }

  getExamsBySchoolInfoAndGrade(examData: any) {
    return this.http.get<any>(`${environment.apiUrl}/api/exams/school-info/${examData.schoolInfo}/grades/${examData.grade}?startDate=${examData.startDate}&endDate=${examData.endDate}`);
  }

  getExamIdsByStaffId(staffId, startDate, endDate, page, size, status) {
    return this.http.get<any>(`${environment.apiUrl}/api/exams/staff/${staffId}?fromDate=${startDate}&endDate=${endDate}&page=${page}&size=${size}&statusList=${status}`);
  }

  getExamCourseDetailsByGradeAndExamId(grade, examId) {
    return this.http.get<any>(`${environment.apiUrl}/api/exam-course-details/grades/${grade}/exams/${examId}`);
  }

  /*By list of grades*/
  getExamCourseDetailsByGradesAndExamId(grades: any[], examId) {
    return this.http.get<any>(`${environment.apiUrl}/api/exam-course-details/exams/${examId}?grades=${grades}`);
  }

  /*By list of grades*/
  getExamCourseDetailsByExamId(examId) {
    return this.http.get<any>(`${environment.apiUrl}/api/exam-course-details/exams/${examId}`);
  }

  deleteExamSlotsByGradeAndExamId(grade, examId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/general-slot-details/grades/${grade}/exams/${examId}`);
  }

  deleteExamById(examId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/exams/${examId}`);
  }

  deleteExamCourseDetailsById(id) {
    return this.http.delete<any>(`${environment.apiUrl}/api/exam-course-details/${id}`);
  }

  getExamById(examId) {
    return this.http.get<any>(`${environment.apiUrl}/api/exams/${examId}`);
  }

  getStudentMarksByExamIdAndEcdId(examId, ecdId) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-marks/exams/${examId}?ecdId=${ecdId}`);
  }

  getStudentMarksByExamIdAndStandardId(examId, stdId) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-marks/exams/${examId}?standardId=${stdId}`);
  }

  getStudentMarksByExamIdEcdIdAndStandardId(examId, ecdId, stdId) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-marks/exams/${examId}?ecdId=${ecdId}&standardId=${stdId}`);
  }

  getStudentMarksByExamIdStandardIdAndRcdIdAndCourseId(examId, stdId, rcdId, courseId) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-marks/exams/${examId}?standardId=${stdId}&rcdId=${rcdId}&courseId=${courseId}`);
  }

  getStudentMarksByExamCourseRcdAndStandardId(examId, stdId, rcdId, courseId) {
    return this.http.get<any>(`${environment.apiUrl}/api/course-grade/exams/${examId}?rcdId=${rcdId}&courseId=${courseId}&standardId=${stdId}`);
  }

  getStudentMarksByExamIdEcdIdRcdIdAndStandardId(examId, ecdId, rcdId, stdId) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-marks/exams/${examId}?ecdId=${ecdId}&standardId=${stdId}&rcdId=${rcdId}`);
  }

  getStudentMarksByEventId(eventId) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-marks/events/${eventId}`);
  }

  getStudentMarksByEventIdAndRcdId(eventId, rcdId) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-marks/events/${eventId}?rcdId=${rcdId}`);
  }

  publishStudentMarksByEventId(eventId) {
    return this.http.put<any>(`${environment.apiUrl}/api/student-marks/events/${eventId}`, null);
  }

  createExamSlots(body) {
    return this.http.post<any>(`${environment.apiUrl}/api/general-slot-details?exam=true`, body);
  }

  updateExamSlots(body) {
    return this.http.put<any>(`${environment.apiUrl}/api/general-slot-details?exam=true`, body);

  }

  createStudentMarksForTestOrAssignment(body, eventId) {
    return this.http.post<any>(`${environment.apiUrl}/api/student-marks?eventId=${eventId}`, body);
  }

  createStudentMarksForTestManualFields(body, eventId, rcdId) {
    return this.http.post<any>(`${environment.apiUrl}/api/student-marks?eventId=${eventId}&rcdId=${rcdId}`, body);
  }

  createStudentMarksForExam(body, ecdId) {
    return this.http.post<any>(`${environment.apiUrl}/api/student-marks?ecdId=${ecdId}`, body);
  }

  createStudentMarksForExamWithRcdId(body, ecdId, rcdId) {
    return this.http.post<any>(`${environment.apiUrl}/api/student-marks?ecdId=${ecdId}&rcdId=${rcdId}`, body);
  }

  createStudentMarksForExamManualFields(body, ecdId, rcdId) {
    return this.http.post<any>(`${environment.apiUrl}/api/student-marks?ecdId=${ecdId}&rcdId=${rcdId}`, body);
  }

  createStudentMarksForExamMByCourseIdAndRcdId(body, rcdId, courseId) {
    return this.http.post<any>(`${environment.apiUrl}/api/student-marks?rcdId=${rcdId}&courseId=${courseId}`, body);
  }

  createStudentMarksForExamByCourseIdAndRcdId(body, rcdId, courseId) {
    return this.http.post<any>(`${environment.apiUrl}/api/course-grade?rcdId=${rcdId}&courseId=${courseId}`, body);
  }

  deleteStudentMarks(ids = []) {
    return this.http.delete<any>(`${environment.apiUrl}/api/student-marks?ids=${ids}`);
  }

  deleteGradesByStudentIdAndCourseId(ids = []) {
    return this.http.delete<any>(`${environment.apiUrl}/api/course-grade?ids=${ids}`);
  }

  updateStudentMarksForExam(body) {
    return this.http.put<any>(`${environment.apiUrl}/api/student-marks`, body);
  }

  getExamSlotsByGradeAndExamId(grade, examId) {
    return this.http.get<any>(`${environment.apiUrl}/api/general-slot-details/grades/${grade}/exams/${examId}`);
  }

  getExamSlotsByExamId(examId) {
    return this.http.get<any>(`${environment.apiUrl}/api/general-slot-details/exams/${examId}`);
  }

  createExam(body) {
    return this.http.post<any>(`${environment.apiUrl}/api/exams`, body);
  }

  updateExam(body) {
    return this.http.put<any>(`${environment.apiUrl}/api/exams`, body);
  }

  createExamCourseDetails(body, examId) {
    return this.http.post<any>(`${environment.apiUrl}/api/exam-course-details/exams/${examId}`, body);
  }

  updateExamCourseDetails(body, examId) {
    return this.http.put<any>(`${environment.apiUrl}/api/exam-course-details/exams/${examId}`, body);
  }

  deleteExamSlotById(id) {
    return this.http.delete<any>(`${environment.apiUrl}/api/general-slot-details/${id}`);
  }

  deleteExamSlotByGsdIds(gsdIds) {
    return this.http.delete<any>(`${environment.apiUrl}/api/general-slot-details/exams?gsdIds=${gsdIds}`);
  }

  deleteExamCourseDetailsByIds(ecdIds) {
    return this.http.delete<any>(`${environment.apiUrl}/api/exam-course-details?ecdIds=${ecdIds}`);
  }

  // api/exams/1004?status=DRAFT
  updateExamStatus(examId, status) {
    return this.http.put<any>(`${environment.apiUrl}/api/exams/${examId}?status=${status}`, {});
  }

  publishExamMarksForSlotsByGradeAndExamId(grade, examId) {
    return this.http.patch<any>(`${environment.apiUrl}/api/general-slot-details/exam/publish-marks?grade=${grade}&examId=${examId}`, {});
  }

  getReportCardDesignByGradeAndExam(examId, grade?) {
    return this.http.get<any>(`${environment.apiUrl}/api/report-card-designs/grade/${grade}?examId=${examId}`);
  }

  getReportCardDesignByExamAndFieldType(examId, grade, fieldType) {
    return this.http.get<any>(`${environment.apiUrl}/api/report-card-designs/grade/${grade}?examId=${examId}&fieldType=${fieldType}`);
  }

  getAttributeValuesByRcdId(rcdId) {
    return this.http.get<any>(`${environment.apiUrl}/api/attribute-value/report-card-design/${rcdId}`);
  }

  createOrUpdateReportCardExam(body, examId, grade?) {
    return this.http.post<any>(`${environment.apiUrl}/api/report-card-designs/grade/${grade}?examId=${examId}`, body);
  }

  deleteManualEntryReportCardDesignsByIds(ids) {
    if (ids && ids.length > 0) {
      return this.http.delete<any>(`${environment.apiUrl}/api/report-card-designs?ids=${ids}`);
    } else {
      return of('Nothing to be deleted');
    }
  }

  getStudentRemarksForExam(examId) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-remarks?examId=${examId}`);
  }

  getStudentRemarksForPeriodicTest(bindingId) {
    return this.http.get<any>(`${environment.apiUrl}/api/student-remarks?bindingId=${bindingId}`);
  }

  createOrUpdateStudentAttributesForExam(body) {
    return this.http.post<any>(`${environment.apiUrl}/api/attribute-value`, body);
  }

  createOrUpdateStudentRemarksForExam(examId, body) {
    return this.http.post<any>(`${environment.apiUrl}/api/student-remarks?examId=${examId}`, body);
  }

  createOrUpdateStudentRemarksForPeriodicTest(bindingId, body) {
    return this.http.post<any>(`${environment.apiUrl}/api/student-remarks?bindingId=${bindingId}`, body);
  }
}
