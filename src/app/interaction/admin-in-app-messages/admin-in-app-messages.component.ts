import {Component, Input, OnInit} from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import {MatDialog} from '@angular/material';
import {GlobalService} from '../../_service/global.service';
import {StaffService} from '../../_service/staff.service';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';
import {ConfirmationDialogComponent} from '../../shared/confirmation-dialog/confirmation-dialog.component';
import {ComposeAdminComponent} from '../compose-admin/compose-admin.component';
import {StudentService} from '../../_service/student.service';

@Component({
  selector: 'app-admin-in-app-messages',
  templateUrl: './admin-in-app-messages.component.html',
  styleUrls: ['./admin-in-app-messages.component.scss']
})
export class AdminInAppMessagesComponent implements OnInit {
  gs;
  uc;
  schoolInfoId;
  moment = moment;
  userId;
  inbox;
  ip = 0;
  outbox;
  op = 0;
  inboxCount;
  pageSizeOptions = [20];
  staffList;
  studentList;

  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService, public dialog: MatDialog, private globalService: GlobalService,
              private staffService: StaffService,  private studentService: StudentService, ) {
    this.gs = globalService;
  }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.userId = this.getAdminUserId();
      this.setUpActivityLogs();
      this.staffService.getStaffListBySchoolInfoId().subscribe(sl => {
        this.staffList = sl;
      });
      this.studentService.getStudentStandardListBySchoolInfoId().subscribe(stl => {
        this.studentList = stl;
      });
    }
  }

  getAdminUserId() {
    const institutes = this.uc.instituteMap;
    const instiMap = institutes;
    if (this.schoolInfoId) {
      // tslint:disable-next-line:forin
      for (const i in instiMap) {
        // tslint:disable-next-line:forin
        for (const j in instiMap[i].schoolMap) {
          for (const schInfo of instiMap[i].schoolMap[j].schoolInfos) {
            // tslint:disable-next-line:triple-equals
            if (schInfo.id == this.schoolInfoId) {
              return schInfo.mainSchoolInfoUserId;
            }
          }
        }
      }
    }

    return null;
  }

  getMessageDate(m, type) {
    if (type === 'inbox') {
      if (this.userId === m.fromUserId) {
        return moment(m.toUserLastMessageDate).format('DD/MM/YYYY hh:mmA');
      } else {
        return moment(m.fromUserLastMessageDate).format('DD/MM/YYYY hh:mmA');
      }
    } else {
      if (this.userId === m.fromUserId) {
        return moment(m.fromUserLastMessageDate).format('DD/MM/YYYY hh:mmA');
      } else {
        return moment(m.toUserLastMessageDate).format('DD/MM/YYYY hh:mmA');
      }
    }
  }

  setUpActivityLogs() {
    forkJoin(
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'PERSONAL&boardAdminMessage=true', this.ip),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'PERSONAL&boardAdminMessage=true', this.op),
    ).subscribe(([r1, r2]) => {
      this.inbox = r1;
      this.outbox = r2;
      this.getCount();
    });
  }

  changePage($event) {
    this.ip = $event.pageIndex;
    this.setUpActivityLogs();
  }

  changePageOutbox($event) {
    this.op = $event.pageIndex;
    this.setUpActivityLogs();
  }

  showComposeModal() {
    const dialogRef = this.dialog.open(ComposeAdminComponent, {
      width: '450px',
      disableClose: true,
      data: {staffList: this.staffList, studentList: this.studentList}
    });

    dialogRef.afterClosed().subscribe(result => {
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

  showDetail(m) {
    if (!m.isExpanded) {
      m.isExpanded = true;
    } else {
      m.isExpanded = false;
    }

    if (this.isUnread(m) === 'bold') {
      this.markRead(m);
    }
  }

  markRead(m) {
    for (const mess of m.messageDTOs) {
      if (!mess.read && mess.toUserId === this.userId) {
        this.staffService.readMessageThread(mess.id).subscribe(data => {
          mess.read = true;
          this.getCount();
        });
      }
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

  activateReply(m) {
    if (!m.replyActive) {
      m.replyActive = true;
      m.messageBody = '';
    } else {
      m.replyActive = false;
    }
  }

  sendReply(m) {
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
      });
    }
  }

}
