import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-create-test',
  templateUrl: './create-test.component.html',
  styleUrls: ['../tests.scss'],
})
export class CreateTestComponent implements OnInit {
  test = {
    date: new Date(),
    description: ''
  };
  @Input() userContext;
  maxDate = new Date();
  minDate = new Date();

  constructor() {

  }

  ngOnInit(): void {
    this.maxDate = new Date(this.userContext.currentSessionEndDate);
  }
}
