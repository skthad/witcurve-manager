import {Component, Input, OnInit} from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import {MatDialog} from '@angular/material';
import {forkJoin} from 'rxjs';
import {StaffService} from '../../_service/staff.service';
import * as moment from 'moment';
import {GlobalService} from '../../_service/global.service';
import {ConfirmationDialogComponent} from '../../shared/confirmation-dialog/confirmation-dialog.component';
import {ComposeInAmComponent} from '../compose-in-am/compose-in-am.component';

@Component({
  selector: 'app-staff-in-app-messages',
  templateUrl: './staff-in-app-messages.component.html',
  styleUrls: ['./staff-in-app-messages.component.scss']
})
export class StaffInAppMessagesComponent implements OnInit {
  inbox = {
    MEETING_REQUEST: {},
    PERSONAL: {},
    ADMIN: {}
  };
  outbox = {
    MEETING_REQUEST: {},
    PERSONAL: {},
    SUBJECT_NOTE: {},
    ADMIN: {}
  };
  box = 'inbox';
  inboxType = 'MEETING_REQUEST';
  outboxType = 'MEETING_REQUEST';
  moment = moment;
  @Input() userId;
  inboxCount;
  uc;
  isAdmin = true;
  schoolInfoId;
  gs;

  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService, public dialog: MatDialog, private globalService: GlobalService,
              private staffService: StaffService, ) {
    this.gs = globalService;
  }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      if (!this.userId) {
        this.userId = this.uc.currentUser.id;
        this.isAdmin = false;
      }
    }
    this.setUpActivityLogs();
  }

  getCount() {
    this.staffService.getCount(this.userId).subscribe(data => {
      this.inboxCount = data;
    });
  }

  totalInboxCount() {
    let count = 0;
    for (const key in this.inboxCount) {
      if (this.inboxCount[key]) {
        count += this.inboxCount[key];
      }
    }
    return count;
  }

  setUpActivityLogs() {
    forkJoin(
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'MEETING_REQUEST'),
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'PERSONAL'),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'MEETING_REQUEST'),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'PERSONAL'),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'SUBJECT_NOTE'),
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'PERSONAL&boardAdminMessage=true'),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'PERSONAL&boardAdminMessage=true'),
    ).subscribe(([r1, r2, r3, r4, r5, r6, r7]) => {
      this.inbox.MEETING_REQUEST = r1;
      this.inbox.PERSONAL = r2;
      this.inbox.ADMIN = r6;
      this.outbox.MEETING_REQUEST = r3;
      this.outbox.PERSONAL = r4;
      this.outbox.SUBJECT_NOTE = r5;
      this.outbox.ADMIN = r7;
      this.getCount();
    });
  }

  approveRequest(m) {
    this.staffService.approveMeetingRequest(m.id).subscribe(data => {
      m.status = 'APPROVED';
    });
  }

  declineRequest(m) {
    this.staffService.declineMeetingRequest(m.id).subscribe(data => {
      m.status = 'DECLINED';
    });
  }

  showComposeModal() {
    const dialogRef = this.dialog.open(ComposeInAmComponent, {
      width: '400px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log(result);
      if (result) {
        this.setUpActivityLogs();
        this.toastr.success(result, 'Success', {closeButton: true});
      }
    });
  }

  deleteThread(m) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm deletion of this Thread',
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.staffService.deleteMessageThread(m.id).subscribe(data => {
          this.toastr.success('Message Thread Deleted', 'Success', {closeButton: true});
          this.setUpActivityLogs();
        }, err => {
          this.toastr.error(err, 'Error', {closeButton: true});
        });
      }
    });
  }

  showDetail(m) {
    if (!m.isExpanded) {
      m.isExpanded = true;
    } else {
      m.isExpanded = false;
    }

    if (this.isUnread(m) === 'bold') {
      this.staffService.readMessageThread(m.id).subscribe(data => {
        for (const mess of m.messageDTOs) {
          if (!mess.read && mess.toUserId === this.userId) {
            mess.read = true;
          }
        }
        this.getCount();
      });
    }
  }

  activateReply(m) {
    if (!m.replyActive) {
      m.replyActive = true;
      m.messageBody = '';
    } else {
      m.replyActive = false;
    }
  }

  isUnread(m) {
    for (const mess of m.messageDTOs) {
      if (!mess.read && mess.toUserId === this.userId) {
        return 'bold';
      }
    }
    return 'normal';
  }

  sendReply(m) {
    console.log(m);
    if (!m.messageBody.trim()) {
      this.toastr.error('Reply Message can\'t be Empty', 'Error', {closeButton: true});
    } else {
      const replyObj = {
        subject: m.messageDTOs[0].subject,
        body: m.messageBody,
        messageThreadId: m.id,
        fromUserId: this.userId,
        toUserId: m.fromUserId !== this.userId ? m.fromUserId : m.toUserId,
      };

      this.staffService.replyMessage(replyObj).subscribe(data => {
        m.replyActive = false;
        m.isExpanded = false;
        this.setUpActivityLogs();
        this.toastr.success('Reply Sent', 'Success', {closeButton: true});
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    }
  }

  tabChanged(ev) {
    if (ev.index > 0) {
      this.box = 'outbox';
    } else {
      this.box = 'inbox';
    }
  }
}
