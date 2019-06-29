import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HomeService {

  constructor(private http: HttpClient) { }

  getHomeContent(userId, schoolInfoId, isAdmin) {
    return this.http.get<any>(`${environment.apiUrl}/api/home/user/${userId}/school-info/${schoolInfoId}?isAdmin=${isAdmin}`);
  }
}
