import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { AuthenticationService } from '../_service/auth.service';
import {Router} from '@angular/router';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
    constructor(private authenticationService: AuthenticationService, private router: Router, ) {}

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return next.handle(request).pipe(catchError(err => {
            if (err.status === 401 || err.status === 403) {
                // auto logout if 401 response returned from api
                this.authenticationService.logout();
            } else if (err.status === 500) {
              return throwError('Something went wrong. Please try again later or contact us contact@witcurve.com');
            } else if (err.status === 404) {
              this.router.navigate(['/']);
              return throwError('The page/service you are trying to access doesn\'t exist.');
            }
            const error = err.error['Error Message'] || err.error.message || err.statusText || 'Something went wrong. Please try again';
            return throwError(error);
        }));
    }
}
