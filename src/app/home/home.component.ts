import {Component, OnInit} from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  constructor() {}

  leaveLetters = [1];
  meetings = [1, 1];
  inbox = [1, 1, 1, 1];
  birthdays = [1];

  ngOnInit(): void {}
}
