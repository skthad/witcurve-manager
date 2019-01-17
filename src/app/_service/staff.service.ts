import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';

import { environment } from '../../environments/environment';

@Injectable()
export class StaffService {
  constructor(private http: HttpClient) { }

  getStaffListBySchoolId(schoolId = 1) {
    return this.http.get<any>(`${environment.apiUrl}/api/staff/schools/${schoolId}`);
  }

}
