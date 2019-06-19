import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-vertical-timeline',
  templateUrl: './vertical-timeline.component.html',
  styleUrls: ['./vertical-timeline.component.scss']
})
export class VerticalTimelineComponent implements OnInit {

  constructor() { }

  timeline = [
    {
      date: 'Today',
      title: 'Title',
      color: '#00a651'
    },
    {
      date: 'Today',
      title: 'Title',
      color: '#3181a6'
    }
  ];

  ngOnInit() {
  }

}
