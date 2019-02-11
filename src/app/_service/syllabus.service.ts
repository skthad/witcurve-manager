import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {AuthenticationService} from './auth.service';

@Injectable()
export class SyllabusService {
  uc;

  constructor(
    private http: HttpClient,
    private authService: AuthenticationService
  ) {
    this.uc = authService.getUserContext();
  }


}
