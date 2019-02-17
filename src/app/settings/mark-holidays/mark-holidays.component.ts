import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-mark-holidays',
  templateUrl: './mark-holidays.component.html',
  styleUrls: ['./mark-holidays.component.scss']
})
export class MarkHolidaysComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

  choosedDate(ev) {
    console.log(ev);
  }

}
