import {Component, OnInit, Input, OnChanges} from '@angular/core';
import * as moment from 'moment';

@Component({
  selector: 'view-calendar',
  templateUrl: './view-calendar.component.html',
  styles: [`
    time.icon {
      display: inline-block;
      position: relative;
      width: 3.5em;
      height: 3.5em;
      background-color: #fff;
      border-radius: 0.6em;
      box-shadow: 1px 1px 1px #bdbdbd;
      overflow: hidden;
      margin: 3px;
    }
    time.icon * {
      display: block;
      width: 100%;
      font-size: 12px;
      font-weight: bold;
      font-style: normal;
      text-align: center;
    }
    time.icon strong {
      position: absolute;
      top: 0;
      padding: 0.3em 0 0.2em;
      color: #fff;
      background-color: #d92323;
      border-bottom: 1px dashed #f37302;
      line-height: 10px;
    }
    time.icon em {
      position: absolute;
      bottom: 0.1em;
      font-size: 9px;
      color: #d92323;
    }
    time.icon span {
      font-size: 20px;
      padding-top: 12px;
      color: #2f2f2f;
    }
  `]
})
export class ViewCalendarComponent implements OnInit, OnChanges {
  @Input() date;
  month;
  day;
  year;

  ngOnInit() {
    if (this.date) {
      const d = moment(this.date);
      this.month = d.format('MMM');
      this.day   = d.format('D');
      this.year  = d.format('YYYY');
    }
  }

  ngOnChanges(changes?: any) {
    if (changes.data && changes.data.currentValue) {
      const d = moment(changes.data.currentValue);
      this.month = d.format('M');
      this.day   = d.format('D');
      this.year  = d.format('YYYY');
      console.log(this);
    }
  }
}
