import {Injectable} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {AuthenticationService} from './auth.service';
import { environment } from '../../environments/environment';
import {map, catchError} from 'rxjs/operators';

@Injectable()
export class MessageService {
  uc;
  schoolInfoId;

  constructor(private http: HttpClient, private authService: AuthenticationService) {
    this.uc = authService.getUserContext();
  }

  postBulkMessage(obj) {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.post<any>(`${environment.apiUrl}/api/send-sms/school-info/${schoolInfoId}`, obj);
  }

  postBulkEmail(obj) {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.post<any>(`${environment.apiUrl}/api/send-mail/school-info/${schoolInfoId}`, obj);
  }

  createNotice(obj) {
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    return this.http.post<any>(`${environment.apiUrl}/api/events?schoolInfoId=${schoolInfoId}`, obj);
  }

  searchKeywords(tag, schoolInfoId) {
    console.log(`${environment.apiUrl}/api/keywords?search=${tag}&schoolInfoId=${schoolInfoId}`);
    return this.http.get<any>(`${environment.apiUrl}/api/keywords?search=${tag}&schoolInfoId=${schoolInfoId}`);
  }
}
