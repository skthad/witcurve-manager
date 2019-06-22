import {Component, Input, OnChanges, OnInit, SimpleChanges} from '@angular/core';

@Component({
  selector: 'app-vertical-timeline',
  templateUrl: './vertical-timeline.component.html',
  styleUrls: ['./vertical-timeline.component.scss']
})
export class VerticalTimelineComponent implements OnInit, OnChanges {

  @Input() eventList;
  eventMap;

  constructor() { }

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
    this.eventMap = map;
  }

}
