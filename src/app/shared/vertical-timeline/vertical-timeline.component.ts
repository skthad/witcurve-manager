import {Component, OnChanges, OnInit, SimpleChanges} from '@angular/core';

@Component({
  selector: 'app-vertical-timeline',
  templateUrl: './vertical-timeline.component.html',
  styleUrls: ['./vertical-timeline.component.scss']
})
export class VerticalTimelineComponent implements OnInit, OnChanges {

  constructor() { }

  eventList = [
    {
      date: 'Today',
      title: 'Title',
      color: '#00a651'
    },
    {
      date: 'Today',
      title: 'Title',
      color: '#3181a6'
    },
    {
      date: 'Tomorrow',
      title: 'Sup',
      color: '#3181a6'
    },
    {
      date: '22/06/2019',
      title: 'Sup',
      color: '#3181a6'
    }
  ];

  eventMap;

  ngOnInit() {
    this.map();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.map();
  }

  map() {
    const map = new Map();
    for (const event of this.eventList) {
      if (!map.get(event.date)) {
        map.set(event.date, []);
      }
      map.get(event.date).push(event);
    }
    console.log(map);
    this.eventMap = map;
  }

}
