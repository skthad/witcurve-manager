import {Injectable} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {AuthenticationService} from './auth.service';
import { environment } from '../../environments/environment';
import {map, catchError} from 'rxjs/operators';

@Injectable()
export class MessageService {
  uc;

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
    return this.http.post<any>(`${environment.apiUrl}/api/events`, obj);
  }

  searchKeywords(tag, schoolInfoId) {
    return this.http.get<any>(`${environment.apiUrl}/api/keywords?search=${tag}&schoolInfoId=${schoolInfoId}`);
  }
}
