import {Component, Input, OnChanges, OnInit, SimpleChanges} from '@angular/core';
import * as moment from 'moment';

@Component({
  selector: 'app-upcoming-events',
  templateUrl: './upcoming-events.component.html',
  styleUrls: ['./upcoming-events.component.scss']
})
export class UpcomingEventsComponent implements OnInit, OnChanges {

  @Input() eventList;
  dateEventsMap;

  moment = moment;
  today;
  tomorrow;

  constructor() { }

  ngOnInit() {
    this.today = moment(new Date());
    this.tomorrow = moment(new Date()).add(1, 'day');
    this.map();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.map();
  }

  map() {
    const map = new Map();
    for (const event of this.eventList) {
      if (event.type === 'ATTENDANCE') {
        continue;
      }

      if (!map.get(event.date)) {
        map.set(event.date, new Map());
      }
      if (!map.get(event.date).get(event.type)) {
        map.get(event.date).set(event.type, []);
      }
      map.get(event.date).get(event.type).push(event);
    }
    this.dateEventsMap = map;
  }

  formatData(date) {
    date = moment(date);
    if (this.today.isSame(date, 'day')) {
      return 'Today';
    } else if (this.tomorrow.isSame(date, 'day')) {
      return 'Tom';
    } else {
      return moment(date).format('Do[,] MMM');
    }
  }

  getEventColor(type) {
    switch (type) {
      case 'HOLIDAY':
      case 'SCHOOL_EVENT':
        return 'red';
      case 'TEST':
      case 'ASSIGNMENT':
        return 'green';
      default:
        return 'blue';
    }
  }


}
