import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {AuthenticationService} from './auth.service';

@Injectable()
export class SettingsService {
  uc;
  schoolInfoId;

  constructor(private http: HttpClient, private authService: AuthenticationService) {
    this.uc = authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
  }

  createEvent(evObj) {
    return this.http.post<any>(`${environment.apiUrl}/api/events?schoolInfoId=${this.schoolInfoId}`, evObj);
  }

  updateEvent(evObj) {
    return this.http.put<any>(`${environment.apiUrl}/api/events?schoolInfoId=${this.schoolInfoId}`, evObj);
  }

  linkCourseContent(courseContents, eventId) {
    return this.http.post<any>(`${environment.apiUrl}/api/event-content/events/${eventId}`, courseContents);
  }

  unlinkCourseContent(eventId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/event-content/events/${eventId}`);
  }

  linkCourseContenttoEcd(courseContents, ecdId) {
    return this.http.post<any>(`${environment.apiUrl}/api/event-content/ecd/${ecdId}`, courseContents);
  }

  unlinkCourseContentsByEcdId(ecdId) {
    return this.http.delete<any>(`${environment.apiUrl}/api/event-content/ecd/${ecdId}`);
  }

  getConfigSettingsForSchoolByTypes(schoolId, types) {
    return this.http.get<any>(`${environment.apiUrl}/api/config-settings/schools/${schoolId}?configTypes=${types}`);
  }

  getSchoolInfoById(id) {
    return this.http.get<any>(`${environment.apiUrl}/api/school-info/${id}`);
  }

  getEvent(id) {
    return this.http.get<any>(`${environment.apiUrl}/api/events/${id}`);
  }

  deleteEvent(id) {
    return this.http.delete<any>(`${environment.apiUrl}/api/events/${id}`);
  }

  createConfigSettingsForSchool(schoolId, configData) {
    return this.http.post<any>(`${environment.apiUrl}/api/config-settings/schools/${schoolId}`, configData);
  }

  updateConfigSettingsForSchool(schoolId, configData) {
    return this.http.put<any>(`${environment.apiUrl}/api/config-settings/schools/${schoolId}`, configData);
  }

  deleteConfigSettingsById(schoolId, configId) {
    return this.http.delete(`${environment.apiUrl}/api/config-settings/${configId}/schools/${schoolId}`);
  }

  getHolidaysAndSchoolEvents() {
    const uc = this.authService.getUserContext();
    const fd = uc.currentSessionStartDate;
    const ed = uc.currentSessionEndDate;
    return this.http.get<any>
    (`${environment.apiUrl}/api/events/schoolInfo/${this.schoolInfoId}/holidays-school-events?fromDate=${fd}&endDate=${ed}`);
  }

  changePassword(passObj) {
    return this.http.post(`${environment.apiUrl}/api/account/change-password`, passObj);
  }

  createPeriodicTests(schoolInfoId, body) {
    return this.http.post(`${environment.apiUrl}/api/events?schoolInfoId=${schoolInfoId}`, body);
  }

  updatePeriodicTests(schoolInfoId, body) {
    return this.http.put(`${environment.apiUrl}/api/events?schoolInfoId=${schoolInfoId}`, body);
  }

  deletePeriodicEventTests(testIds) {
    return this.http.delete(`${environment.apiUrl}/api/events/periodic-tests/delete?ids=${testIds}`);
  }

  getPeriodicTestEventsByBindingId(bindingId) {
    return this.http.get(`${environment.apiUrl}/api/events/periodic-tests/binding/${bindingId}`);
  }

  getReportCardHtmlTemplate(body) {
    return this.http.post(`${environment.apiUrl}/api/report-card/template-html`, body, {  responseType: 'text' });
  }
}
