import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AuthenticationService} from './auth.service';
import {StandardService} from './standard.service';
import {Observable, of, throwError} from 'rxjs';
import { environment } from '../../environments/environment';
import { isNumeric } from 'rxjs/internal-compatibility';
import * as moment from 'moment';
import * as uuid from 'uuid';
import {map, catchError} from 'rxjs/operators';

@Injectable()
export class GlobalService {
  standardList;
  constructor(private http: HttpClient,
              private authenticationService: AuthenticationService,
              private standardService: StandardService) { }

  getStandardListForSchoolInfo(updated = false): Observable<any> {
    if (this.standardList === null || this.standardList === undefined || updated) {
      const schoolInfoId = localStorage.getItem('schoolInfoId');
      this.http.get(`${environment.apiUrl}/api/standards/school-info/${schoolInfoId}`).subscribe((data) => {
        this.standardList = data;
      });
      return this.http.get(`${environment.apiUrl}/api/standards/school-info/${schoolInfoId}`);
    } else {
      return of(this.standardList);
    }
  }

  /*Will return grade + section name from standardId*/
  getStandardNameFromStandardId(standardId) {
    let standardName = '';
    if (standardId && this.standardList) {
      this.standardList.forEach((standard) => {
        if (standard.id === standardId) {
          standardName = standard.grade + ' ' + standard.section;
          return standardName;
        }
      });
    }
    return standardName;
  }

  showErrorDiv() {
    setTimeout(() => {
      window['foundError'] = true;
    }, 0);
  }

  hideErrorDiv() {
    window['foundError'] = true;
  }

  /*Convert 1200 to 12:00*/
  convertTimeValuetoTime(time) {
    if (time) {
      const hr = time.substr(0, 2);
      const min = time.substr(2, 2);
      return `${hr}:${min}`;
    }
    return '';
  }

  /*time should be in hh:mm or hhmm, duration in mins
  * Output is hr : min
  * */
  addDurationToTime(time, duration) {
    if (time && duration) {
      if (!time.includes(':')) {
        time = this.convertTimeValuetoTime(time);
      }
      let hr = parseInt(time.split(':')[0], 10);
      const min = parseInt(time.split(':')[1], 10);
      const totalMin: number = min + duration;
      if (time.includes('PM') && hr < 12) {
        hr += 12;
      }
      const x = Math.floor(totalMin / 60);
      const y = (totalMin % 60);
      const hrCurr = hr + x;
      const minCurr = y;

      return (hrCurr < 10 ? '0' + hrCurr : hrCurr) + ' :' + (minCurr < 10 ? '0' + minCurr : minCurr);
    }
    return '';
  }

  /*time should be in hh:mm or hhmm, duration in mins
  * output hh:mm AM / PM
  * */
  addAMorPMtoTime(time) {
    if (time) {
      if (!time.includes(':')) {
        time = this.convertTimeValuetoTime(time);
      }
      const hr = parseInt(time.split(':')[0], 10);
      const min = parseInt(time.split(':')[1], 10);

      return ((hr > 12 ? (hr - 12 < 10 ? '0' + (hr - 12) : hr - 12) : (hr < 10 ? '0' + hr : hr)) + ' :' +
        (min < 10 ? '0' + min : min) + (hr < 12 ? ' AM' : ' PM'));
    }
    return '';
  }

  /*time should be in hh:mm or hhmm, duration in mins
  * output AM / PM
  * */
  getAMorPMfromTime(time) {
    if (time) {
      if (!time.includes(':')) {
        time = this.convertTimeValuetoTime(time);
      }
      const hr = parseInt(time.split(':')[0], 10);
      const min = parseInt(time.split(':')[1], 10);

      return hr < 12 ? 'AM' : 'PM';
    }
    return '';
  }

  /*time should be in hhmm or hh:mm*/
  getHoursAndMinsFromTimeString(time) {
    if (time) {
      if (!time.includes(':')) {
        time = this.convertTimeValuetoTime(time);
      }
      const hr = parseInt(time.split(':')[0], 10);
      const min = parseInt(time.split(':')[1], 10);

      return {
        hour: hr,
        minute: min,
        second: 0
      };
    }
    return {
      hour: 0,
      minute: 0,
      second: 0
    };
  }

  /*time should be {hour: , minute: } and hour is in 24 hr time i.e if PM hour should be 13 or 23  etc*/
  getTimeInHHMM(time) {
    let t = '';
    if (time.hour < 10) {
      t = '0' + time.hour;
    } else {
      t = time.hour + '';
    }
    if (parseInt(time.minute) < 10) {
      t += '0' + parseInt(time.minute);
    } else if (parseInt(time.minute)) {
      t += parseInt(time.minute);
    }
    return t;
  }

  /*startTime, endTime should be {hour: , minute: }*/
  getDuration(startTime, endTime) {
    const startMin = isNumeric(startTime.minute) ? parseInt(startTime.minute) : 0;
    const endMin = isNumeric(endTime.minute) ? parseInt(endTime.minute) : 0;
    return (endTime.hour * 60 + endMin) - (startTime.hour * 60 + startMin);
  }

  copyObj(obj) {
    if (obj) {
      return JSON.parse(JSON.stringify(obj));
    }
    return obj;
  }

  returnCommonElementsFromArrays(array1, array2) {
    return array2.filter((obj) => array1.includes(obj));
  }

  returnUnCommonElementsFromArrays(array1, array2) {
    return array1.concat(array2.filter((item) => {
      return !array1.includes(item);
    }));
  }

  haveCommonElements(array1, array2) {
    if (array1 && array2) {
      const array3 = array2.filter((obj) => array1.includes(obj));
      return array3 && array3.length > 0;
    }
    return false;
  }

  removeFromArray(array, elem) {
    if (array.includes(elem)) {
      const index = array.indexOf(elem);
      array.splice(index, 1);
    }
    return array;
  }

  isDateAfterToday(date) {
    return new Date(moment().format('YYYY-MM-DD')).getTime() <= new Date(date).getTime();
  }

  public async downloadFile(fileName, attachmentId): Promise<void> {
    this.downloadAttachment(attachmentId).subscribe(blob => {
      const link = window.document.createElement('a');
      window.document.body.appendChild(link);
      link.href = URL.createObjectURL(blob);
      link.download = fileName ? fileName : 'untitled';
      link.click();
    });
  }

  downloadAttachment(attachmentId: number) {
    return this.http.get(`${environment.apiUrl}/api/attachments/${attachmentId}/download`, {responseType: 'blob'}).pipe(
      map((res) => {
        return new Blob([res], {type: 'application/octet-stream'});
      }), catchError( error => {
        return throwError( 'Something went wrong!' );
      }));
  }

  generateRandomNumber() {
    return uuid.v4();
  }
}
