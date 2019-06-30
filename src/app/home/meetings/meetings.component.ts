import {Component, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';
import * as moment from 'moment';
import {GlobalService} from '../../_service/global.service';
import {StaffService} from '../../_service/staff.service';
import {AuthenticationService} from '../../_service/auth.service';

@Component({
  selector: 'app-meetings',
  templateUrl: './meetings.component.html',
  styleUrls: ['./meetings.component.scss']
})
export class MeetingsComponent implements OnInit, OnDestroy {

  moment = moment;
  userId;
  subscriptionList = [];

  @Input() meetings;
  @Output() updated = new EventEmitter();

  constructor(private globalService: GlobalService,
              private staffService: StaffService,
              private authService: AuthenticationService) { }

  ngOnInit() {
    const uc = this.authService.getUserContext();
    if (uc) {
     this.userId = uc.currentUser.id;
    }
  }


  approveRequest(m) {
    this.markRead(m);
    this.subscriptionList.push(
      this.staffService.approveMeetingRequest(m.id).subscribe(data => {
        this.updated.emit();
      })
    );
  }

  declineRequest(m) {
    this.markRead(m);
    this.subscriptionList.push(
      this.staffService.declineMeetingRequest(m.id).subscribe(data => {
        this.updated.emit();
      })
    );
  }

  markRead(m) {
    for (const mess of m.messageDTOs) {
      if (!mess.read && mess.toUserId === this.userId) {
        this.staffService.readMessageThread(mess.id).subscribe(data => {
          mess.read = true;
        });
      }
    }
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
