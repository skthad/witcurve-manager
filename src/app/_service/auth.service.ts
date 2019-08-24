import {Injectable} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {catchError, map} from 'rxjs/operators';

import { environment } from '../../environments/environment';
import {Observable, of} from 'rxjs';
import {NavigationStart, Router} from '@angular/router';

@Injectable()
export class AuthenticationService {
  isLoading = false;
  isLoggedIn;
  subscription;
  constructor(private http: HttpClient, private router: Router) {
    this.isLoggedIn = this.getUserContext() && localStorage.getItem('token_jwt') ? true : false;
  }

  login(username: string, password: string, rememberMe: boolean) {
    const requestBody = { username: username, password: password, rememberMe: rememberMe};
    return this.http.post<any>(`${environment.apiUrl}/api/authenticate`, requestBody)
      .pipe(map(token => {
        // login successful if there's a jwt token in the response
        if (token && token.id_token) {
          // store user details and jwt token in local storage to keep user logged in between page refreshes
          localStorage.setItem('token_jwt', JSON.stringify(token));
          this.isLoggedIn = true;
        }
        return token;
      }),
      catchError((err, caught) => {
        return [];
      })
      );
  }

  logout() {
    // remove user from local storage to log user out
    localStorage.removeItem('user_context');
    localStorage.removeItem('token_jwt');
    localStorage.removeItem('schoolInfoId');
    this.isLoggedIn = false;
  }

  isLoggedInCheck() {
    return this.isLoggedIn;
  }

  setUserContext() {
    return this.http.get<any> (`${environment.apiUrl}/api/user-context`);
  }

  getUserContext() {
    const userContext = localStorage.getItem('user_context');
    if (userContext) {
      return JSON.parse(userContext);
    } else {
      if (!this.isLoading) {
        this.logout();
      }
    }
  }

  getUserContextObservable(): Observable<any> {
    const userContext = localStorage.getItem('user_context');
    if (userContext) {
      return of(JSON.parse(userContext));
    } else if (this.isLoading) {
      return this.http.get<any> (`${environment.apiUrl}/api/user-context`);
    } else {
        this.logout();
    }
  }

  requestPasswordMail(username) {
    return this.http.post<any>(`${environment.apiUrl}/api/account/request-reset-password`, { username: username });
  }

  resetPassword(resetToken, newPassword) {
    const body = { resetToken: resetToken, newPassword: newPassword };
    return this.http.post<any>(`${environment.apiUrl}/api/account/reset-password`, body);
  }

}
