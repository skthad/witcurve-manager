import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';

import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { catchError, finalize, map } from 'rxjs/operators';
import 'rxjs/add/observable/throw';

@Injectable()
export class HTTPStatus {
  private requestInFlight$: BehaviorSubject<boolean>;
  constructor() {
    this.requestInFlight$ = new BehaviorSubject(false);
  }

  setHttpStatus(inFlight: boolean) {
    this.requestInFlight$.next(inFlight);
  }

  getHttpStatus(): Observable<boolean> {
    return this.requestInFlight$.asObservable();
  }
}

@Injectable()
export class HTTPListener implements HttpInterceptor {
  constructor(private status: HTTPStatus) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    let flag = true;
    const exempt = ['/message-thread/read/message', ];
    for (const e of exempt) {
      if (req.url.includes(e)) {
        flag = false;
      }
    }

    if (flag) {
      this.status.setHttpStatus(true);
      return next.handle(req).pipe(
        map(event => {
          return event;
        }),
        catchError(error => {
          return Observable.throw(error);
        }),
        finalize(() => {
          this.status.setHttpStatus(false);
        })
      );
    } else {
      this.status.setHttpStatus(false);
      return next.handle(req).pipe(
        map(event => {
          return event;
        }),
        catchError(error => {
          return Observable.throw(error);
        }),
        finalize(() => {
          this.status.setHttpStatus(false);
        })
      );
    }
  }
}
