import {Component, OnDestroy, OnInit} from '@angular/core';
import {MatDialog} from '@angular/material';
import {ToastrService} from 'ngx-toastr';
import {ComposeLeaveApplicationComponent} from './compose-leave-application/compose-leave-application.component';
import {StaffService} from '../../_service/staff.service';
import * as moment from 'moment';

@Component({
  selector: 'app-staff-leave-application',
  templateUrl: './staff-leave-application.component.html',
  styleUrls: ['./staff-leave-application.component.scss']
})
export class StaffLeaveApplicationComponent implements OnInit, OnDestroy {

  moment = moment;
  keys = Object.keys;

  subscriptionList = [];
  leaveRequests: any;

  constructor(private dialog: MatDialog,
              private toastr: ToastrService,
              private staffService: StaffService) { }

  ngOnInit() {
    this.updatedList();
  }

  updatedList() {
    this.subscriptionList.push(
      this.staffService.getStaffLeaveLetters().subscribe((res) => {
        this.leaveRequests = res;
      })
    );
  }

  showComposeModal() {
    const dialogRef = this.dialog.open(ComposeLeaveApplicationComponent, {
      width: '600px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(result => {
      this.updatedList();
    });
  }

  getEmployeeId(leave) {
    return leave.createdBy.replace(leave.schoolInfoId + '-', '') ;
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach(s => s.unsubscribe());
    this.subscriptionList = [];
  }

}
