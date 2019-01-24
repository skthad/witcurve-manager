import { Component, OnInit } from '@angular/core';
import {StaffService} from '../../_service/staff.service';
import * as moment from 'moment';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'app-add-staff',
  templateUrl: './add-staff.component.html',
  styleUrls: ['./add-staff.component.scss']
})
export class AddStaffComponent implements OnInit {
  staffInfo = {
    type: 'TEACHING',
  };
  staffId;
  formType = 'add';
  constructor(private staffService: StaffService, private route: ActivatedRoute) {
    this.route.params.subscribe(params => {
      if (params && params.id) {
        this.formType = 'edit';
        this.staffId = params.id;
        this.staffService.getStaffDetailById(this.staffId).subscribe(info => {
          this.staffInfo = info;
        });
      }
    });
  }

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
