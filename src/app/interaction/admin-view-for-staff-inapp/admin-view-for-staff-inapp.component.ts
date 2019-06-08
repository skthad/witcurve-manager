import { Component, OnInit } from '@angular/core';
import {StaffService} from '../../_service/staff.service';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {FormControl} from '@angular/forms';

export interface Staff {
  id: number;
  name: string;
  userId: any;
  employeeId: any;
}

@Component({
  selector: 'app-admin-view-for-staff-inapp',
  templateUrl: './admin-view-for-staff-inapp.component.html',
  styleUrls: ['./admin-view-for-staff-inapp.component.scss']
})
export class AdminViewForStaffInappComponent implements OnInit {
  uc;
  schoolInfoId;
  staffList: Staff[] = [];
  selectedStaff;
  stateCtrl = new FormControl();
  filteredStaffs;

  constructor(private staffService: StaffService,
              private authService: AuthenticationService,
              private router: Router ) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.staffService.getStaffListBySchoolInfoId()
        .subscribe((data) => {
          for (const staff of data) {
            this.staffList.push({
              id: staff.id,
              name: staff.firstName + ' ' + staff.lastName,
              userId: staff.userId,
              employeeId: staff.employeeId
            });
          }

          this.stateCtrl.valueChanges.subscribe(newValue => {
            this.filteredStaffs = this.filterValues(newValue);
          });
        });
    }
  }

  filterValues(search: string) {
    return this.staffList.filter(value =>
      value.name.toLowerCase().includes(search.toLowerCase()));
  }

  staffSelected(staff, ev) {
    if (ev.source.selected) {
      this.selectedStaff = null;
      setTimeout(() => {
        this.selectedStaff = staff;
      }, 0);
    }
  }

}
