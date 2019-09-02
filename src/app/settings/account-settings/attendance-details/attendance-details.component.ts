import {Component, Inject, OnInit} from '@angular/core';
import * as moment from 'moment';
import {AuthenticationService} from '../../../_service/auth.service';
import {MAT_DIALOG_DATA} from '@angular/material';

@Component({
  selector: 'app-attendance-details',
  templateUrl: './attendance-details.component.html',
  styleUrls: ['./attendance-details.component.scss']
})
export class AttendanceDetailsComponent implements OnInit {

  moment = moment;

  completeMonthDates = [];
  completeMonthDatesFormat = [];

  dateRange;
  completeData;
  fromDate;
  toDate;
  length;
  index;

  uc;

  constructor(private authenticationService: AuthenticationService,
              @Inject(MAT_DIALOG_DATA) public data) {
  }

  ngOnInit() {
    this.uc = this.authenticationService.getUserContext();

    this.dateRange = this.data.dateRange;
    this.completeData = this.data.completeData;
    this.fromDate = this.data.fromDate;
    this.toDate = this.data.toDate;
    this.length = this.data.length;
    this.index = this.data.index;

    this.populateMonthsData();
  }

  getAttendanceValue(i) {
    const date = this.completeMonthDatesFormat[i];
    const newDate = moment(this.completeMonthDates[i] + '-' + date.split('-')[0]);
    if (newDate.day() === 0) {
      return 'SUNDAY';
    }
    if (this.isHoliday(date)) {
      return 'HOLIDAY';
    }

    for (let k = 0; k < this.completeData.length; k++) {
      const dataDateMonth = this.completeData[k].date;
      if (dataDateMonth === date) {
        if (this.completeData[k].attendanceType === 'PRESENT') {
          return 'PRESENT';
        } else if (this.completeData[k].attendanceType === 'HALF_DAY') {
          return 'HALF_DAY';
        } else if (this.completeData[k].attendanceType === 'ABSENT') {
          return 'ABSENT';
        }
      }
    }

    return 'NO DATA';
  }

  isHoliday(i) {
    for (const day of this.getPopulatedHoliday(this.uc.holidayList)) {
      if (moment(i).format('YYYY-MM-DD') === day.date) {
        return true;
      }
    }
    return false;
  }

  getPopulatedHoliday(datas) {
    const length = datas.length;
    for (let i = 0; i < length; i++) {
      const data = datas[i];
      if (data.type === 'HOLIDAY') {
        const date = data.date;
        const endDate  = data.endDate;
        if (date !== endDate) {
          const startDate = moment(date).add(1, 'd');
          const someEndDate = moment(endDate);
          for (let p = startDate; p <= someEndDate; p = p.add(1, 'd')) {
            const someDatas = Object.assign({}, data);
            someDatas.date =  moment(p).format('YYYY-MM-DD');
            datas.push(someDatas);
          }
        }
      }
    }
    return datas;
  }


  populateMonthsData() {
    let startDate, endDate;
    if (this.index === 0) {
      startDate = moment(this.fromDate);
    } else {
      startDate = moment(this.dateRange);
    }
    if (this.index === this.length - 1) {
      endDate = moment(this.toDate);
    } else {
      endDate = moment(startDate).endOf('month');
    }

    for (let p = startDate; p <= endDate; p = p.add(1, 'd')) {
      this.completeMonthDatesFormat.push(moment(p).format(('YYYY-MM-DD')));
      this.completeMonthDates.push(moment(p).format('DD-MMM'));
    }
  }


  getSideClass(dayType) {
    switch (dayType) {
      case 'SUNDAY':
        return 'sunday-color';
      case 'HOLIDAY':
        return 'holiday-color';
      case 'PRESENT' :
        return 'present-color';
      case 'HALF_DAY' :
        return 'half-day-color';
      case 'ABSENT' :
        return 'absent-color';
      case 'NO DATA':
        return 'no-data-color';
    }
  }

}
