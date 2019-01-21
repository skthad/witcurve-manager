import {Component, OnInit, ViewChild} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {StaffService} from '../../_service/staff.service';
import {ActivatedRoute} from '@angular/router';
import * as moment from 'moment';

@Component({
  selector: 'staff-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent {
  staffId;
  Arr = Array;
  daysInMonth = 31;
  miy = 12;
  moment = moment;
  staffInfo;

  constructor(private staffService: StaffService, private route: ActivatedRoute) {
    this.route.params.subscribe(params => {
      this.staffId = params.id;
      this.setStaffDetails();
      console.log(params);
    });
  }

  setStaffDetails() {
    this.staffService.getStaffDetailById(this.staffId).subscribe(info => {
      this.staffInfo = info;
      console.log(this.staffInfo);
    });
  }
}
