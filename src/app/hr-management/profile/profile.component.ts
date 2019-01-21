import {Component, OnInit, ViewChild} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {StaffService} from '../../_service/staff.service';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'staff-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent {
  staffId;
  constructor(private staffService: StaffService, private route: ActivatedRoute) {
    this.route.params.subscribe(params => {
      this.staffId = params.id;
      this.setStaffDetails();
      console.log(params);
    });
  }

  setStaffDetails() {

  }
}
