import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-sms',
  templateUrl: './sms.component.html',
  styleUrls: ['./sms.component.scss']
})
export class SmsComponent implements OnInit {
  staffs = false;
  students = false;
  csFormatted;

  constructor() { }

  ngOnInit() {
  }

  classesSelected(ev) {
    console.log(ev);
    this.csFormatted = ev;
  }

}
