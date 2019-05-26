import {Component, Input, OnInit} from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import {MatDialog} from '@angular/material';
import {forkJoin} from 'rxjs';
import {StaffService} from '../../_service/staff.service';
import * as moment from 'moment';

@Component({
  selector: 'app-staff-in-app-messages',
  templateUrl: './staff-in-app-messages.component.html',
  styleUrls: ['./staff-in-app-messages.component.scss']
})
export class StaffInAppMessagesComponent implements OnInit {
  inbox = {
    MEETING_REQUEST: {content: []},
    PERSONAL: {}
  };
  outbox = {
    MEETING_REQUEST: {},
    PERSONAL: {},
    SUBJECT_NOTE: {},
  };
  inboxType = 'MEETING_REQUEST';
  outboxType = 'MEETING_REQUEST';
  moment = moment;
  @Input() staffId;
  @Input() userId;
  uc;
  schoolInfoId;

  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService, public dialog: MatDialog,
              private staffService: StaffService, ) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      if (!this.userId) {
        this.userId = this.uc.currentUser.id;
      }
    }
    this.setUpActivityLogs();
  }

  setUpActivityLogs() {
    forkJoin(
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'MEETING_REQUEST'),
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'PERSONAL'),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'MEETING_REQUEST'),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'PERSONAL'),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'SUBJECT_NOTE'),
    ).subscribe(([r1, r2, r3, r4, r5]) => {
      this.inbox.MEETING_REQUEST = r1;
      this.inbox.PERSONAL = r2;
      this.outbox.MEETING_REQUEST = r3;
      this.outbox.PERSONAL = r4;
      this.outbox.SUBJECT_NOTE = r5;
    });
  }

  tabChanged(ev) {

  }
}
