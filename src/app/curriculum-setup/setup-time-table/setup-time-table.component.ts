import {Component, OnInit} from '@angular/core';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-setup-timetable',
  templateUrl: './setup-time-table.component.html',
  styleUrls: ['./setup-time-table.component.scss']
})
export class SetupTimeTableComponent implements OnInit {
  sectionList = [
    '1A', '1B', '2A', '2B', '2C', '3A', '3B', '4A', '4B'
  ];
  Arr = Array;
  breaksCount = 0;
  breaks = [];
  sections = [];
  time: any;
  numPeriod = 1;
  durationPeriod = 45;
  viewPreview = false;
  header = [];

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
      periodDD.push({name: 'Period ' + (i + 1), value: i, isDisabled: this.checkPer(i)});
    }

    this.breaksCount++;
    this.breaks.push({startAfter: null, duration: 30, periodDD: periodDD});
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

    this. header = [];

    const count = this.numPeriod + this.breaksCount;
    for (let i = 0; i < count ; i++) {
      const time = this.setTime(i);
      this.header.push(time);
    }

    console.log(this.header);
    this.viewPreview = true;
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
      if (this.breaks[br].startAfter === count - 2) {
        totalMin = min + this.breaks[br].duration;
        x = Math.floor(totalMin / 60);
        y = (totalMin % 60);
        hrCurr = hr + x;
        minCurr = y;
        return {
          time: ((hrCurr > 12 ? (hrCurr - 12) : hrCurr) + ':' +  (minCurr < 10 ? '0' + minCurr : minCurr) + (hrCurr < 12 ? 'AM' : 'PM')),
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
