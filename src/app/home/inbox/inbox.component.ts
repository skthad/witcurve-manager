import {Component, Input, OnInit} from '@angular/core';

@Component({
  selector: 'app-inbox',
  templateUrl: './inbox.component.html',
  styleUrls: ['./inbox.component.scss']
})
export class InboxComponent implements OnInit {

  @Input() parent;
  @Input() admin;
  @Input() staff;

  constructor() { }

  ngOnInit() {
  }

}
