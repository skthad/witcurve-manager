import { Component, OnInit } from '@angular/core';
import {StaffService} from '../../_service/staff.service';

@Component({
  selector: 'app-leave-management',
  templateUrl: './leave-management.component.html',
  styleUrls: ['./leave-management.component.scss']
})
export class LeaveManagementComponent implements OnInit {
  leaveRequests: any;
  keys = Object.keys;

  constructor(private staffService: StaffService) { }

  ngOnInit() {
    this.staffService.getAllPendingStaffLeaveLetters().subscribe(ll => {
      this.leaveRequests = ll;
    });
  }

}
