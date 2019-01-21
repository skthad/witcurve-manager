import { Component, OnInit } from '@angular/core';
import {StaffService} from '../../_service/staff.service';
import * as moment from 'moment';

@Component({
  selector: 'app-add-staff',
  templateUrl: './add-staff.component.html',
  styleUrls: ['./add-staff.component.scss']
})
export class AddStaffComponent implements OnInit {
  staffInfo = {
    type: 'TEACHING',
  };
  constructor(private staffService: StaffService) { }

  ngOnInit() {
  }

  addStaff() {
    const uc = JSON.parse(localStorage.getItem('user_context'));
    this.staffInfo['joiningDate'] = moment(this.staffInfo['joiningDate']).format('YYYY-MM-DD');
    this.staffInfo['dateOfBirth'] = moment(this.staffInfo['dateOfBirth']).format('YYYY-MM-DD');
    this.staffInfo['schoolInfo'] = uc.currentUser.staffDTO.schoolInfo;
    this.staffService.createStaff(this.staffInfo).subscribe(data => {
      console.log(data);
    });
  }

}
