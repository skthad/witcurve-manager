import {Component, OnInit} from '@angular/core';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-setup-timetable',
  templateUrl: './setup-time-table.component.html',
  styleUrls: ['./setup-time-table.component.scss']
})
export class SetupTimeTableComponent implements OnInit {
  Arr = Array;
  breaksCount = 0;
  breaks = [];
  sections = [];
  time: any;
  numPeriod = 1;
  durationPeriod = 45;
  viewPreview = false;
  header = [];
  breakIds = [];

  constructor(private toastr: ToastrService) {
  }

  ngOnInit() {}

  addBreak() {
    if (!this.numPeriod || this.numPeriod < 0) {
      this.toastr.error('Set number of periods', 'Error', { closeButton: true });
      return;
    }
    const periodDD = [];
    for (let i = 0; i < this.numPeriod; i++) {
      if (!this.checkPer(i)) {
        periodDD.push({name: 'Period ' + (i + 1), value: i});
      }
    }

    this.breaks.push({startAfter: periodDD[0].value, duration: 30, periodDD: periodDD, id: this.getBreakId()});
    this.breaksCount++;
  }

  deleteBreak(breakId) {
    for (let i = 0; i < this.breaks.length; i++) {
      if (this.breaks[i].id === breakId) {
        this.breaks.splice(i, 1);
        this.breaksCount--;
        break;
      }
    }
  }

  getBreakId() {
    if (this.breakIds.length === 0) {
      this.breakIds.push(0);
    } else {
      const lastId = this.breakIds[this.breakIds.length - 1];
      this.breakIds.push(lastId + 1);
    }
    return this.breakIds[this.breakIds.length - 1];
  }

  checkPer(i) {
    for (const ind in this.breaks) {
      if (this.breaks[ind].startAfter === i) {
        return true;
      }
    }

    return false;
  }

  showPreview() {
    console.log(this.time);
    console.log(this.breaks);
    if (!this.time) {
      this.toastr.error('Select start time', 'Error', { closeButton: true });
      return;
    }

    this.header = [];

    // const count = this.numPeriod + this.breaksCount;
    //     // for (let i = 0; i < count ; i++) {
    //     //   const time = this.setTime(i);
    //     //   this.header.push(time);
    //     // }
    for (let i = 0; i < this.numPeriod; i++) {
      this.addPeriodOrBreak(i);
    }

    console.log(this.header);
    this.viewPreview = true;
  }

  addPeriodOrBreak(count) {
    if (this.header.length === 0) {
      const h = this.time.hour;
      const m = this.time.minute;
      this.header.push(
        {
          time: ((h > 12 ? (h - 12) : h) + ':' +  (m < 10 ? '0' + m : m) + (h < 12 ? 'AM' : 'PM')),
          isBreak: false,
        });
    } else {
      // if (!this.header[this.header.length - 1].isBreak) {
      const lastPer = this.header[this.header.length - 1].time;
      const hr = parseInt(lastPer.split(':')[0], 10);
      const min = parseInt(lastPer.split(':')[1], 10);
      console.log(lastPer, hr, min);
      let totalMin: number = min + this.durationPeriod;
      let hrCurr: number, minCurr: number, x: number, y: number;
      // let isBreakPresent = false;
      for (const br in this.breaks) {
        if (this.breaks[br].startAfter === count - 1) {
          x = Math.floor(totalMin / 60);
          y = (totalMin % 60);
          hrCurr = hr + x;
          minCurr = y;
          // isBreakPresent = true;
          totalMin = totalMin + this.breaks[br].duration;
          this.header.push({
            time: ((hrCurr > 12 ? (hrCurr - 12) : hrCurr) + ':' + (minCurr < 10 ? '0' + minCurr : minCurr) + (hrCurr < 12 ? 'AM' : 'PM')),
            isBreak: true
          });
          break;
        }
      }

      // if (!isBreakPresent) {
      //   totalMin = totalMin + this.durationPeriod;
      // }
      x = Math.floor(totalMin / 60);
      y = (totalMin % 60);
      hrCurr = hr + x;
      minCurr = y;

      this.header.push({
        time: ((hrCurr > 12 ? (hrCurr - 12) : hrCurr) + ':' +  (minCurr < 10 ? '0' + minCurr : minCurr) + (hrCurr < 12 ? 'AM' : 'PM')),
        isBreak: false
      });
      // }
    }
  }

  setTime(count) {
    if (count === 0) {
      const h = this.time.hour;
      const m = this.time.minute;
      return {time: ((h > 12 ? (h - 12) : h) + ':' +  (m < 10 ? '0' + m : m) + (h < 12 ? 'AM' : 'PM')), isBreak: false};
    }
    const lastPer = this.header[this.header.length - 1].time;
    const hr = parseInt(lastPer.split(':')[0], 10);
    const min = parseInt(lastPer.split(':')[1], 10);
    console.log(lastPer, hr, min);
    let totalMin: number, hrCurr: number, minCurr: number, x: number, y: number;

    for (const br in this.breaks) {
      if (this.breaks[br].startAfter === count - 1) {
        totalMin = min + this.breaks[br].duration;
        x = Math.floor(totalMin / 60);
        y = (totalMin % 60);
        hrCurr = hr + x;
        minCurr = y;
        return {
          time: ((hrCurr > 12 ? (hrCurr - 12) : hrCurr) + ':' + (minCurr < 10 ? '0' + minCurr : minCurr) + (hrCurr < 12 ? 'AM' : 'PM')),
          isBreak: true
        };
      }
    }

    totalMin = min + this.durationPeriod;
    x = Math.floor(totalMin / 60);
    y = (totalMin % 60);
    hrCurr = hr + x;
    minCurr = y;

    return {
      time: ((hrCurr > 12 ? (hrCurr - 12) : hrCurr) + ':' +  (minCurr < 10 ? '0' + minCurr : minCurr) + (hrCurr < 12 ? 'AM' : 'PM')),
      isBreak: false
    };
  }
}
