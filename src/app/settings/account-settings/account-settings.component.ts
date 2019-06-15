import {Component, OnDestroy, OnInit} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import {AuthenticationService} from '../../_service/auth.service';
import {StaffService} from '../../_service/staff.service';
import {AuthoritiesService} from '../../_service/authorities.service';
import {GlobalConstantsService} from '../../_service/global-constants.service';
import * as moment from 'moment';

@Component({
  selector: 'app-account-settings',
  templateUrl: './account-settings.component.html',
  styleUrls: ['./account-settings.component.scss']
})
export class AccountSettingsComponent implements OnInit, OnDestroy {

  moment = moment;

  currentPassword = '';
  newPassword = '';
  newPass = '';

  uc;
  staff;
  editStaff = false;

  bloodGroups;

  subscriptionList = [];

  constructor(private toastr: ToastrService,
              private authenticationService: AuthenticationService,
              private staffService: StaffService,
              private authoritiesService: AuthoritiesService,
              private settingService: SettingsService,
              private globalConstantsService: GlobalConstantsService) { }

  ngOnInit() {
    this.bloodGroups = this.globalConstantsService.getBloodGroupWithNames();

    this.uc = this.authenticationService.getUserContext();
    if (this.uc && this.authoritiesService.isTeachingStaff()) {
      this.subscriptionList.push(
        this.staffService.getStaffDetailById(this.uc.currentUser.staffDTO.id).subscribe((staff) => {
          this.staff = staff;
        })
      );
    }
  }

  updateStaff() {
    if (!this.staff['dateOfBirth']) {
      this.toastr.error('Please Enter Date of Birth', 'Error', {closeButton: true});
    } else if (!this.staff['email']) {
      this.toastr.error('Please Enter Email', 'Error', {closeButton: true});
    }  else if (!this.staff['address1']) {
      this.toastr.error('Please Enter Address 1', 'Error', {closeButton: true});
    }  else if (!this.staff['city']) {
      this.toastr.error('Please Enter City', 'Error', {closeButton: true});
    } else {
      this.staff.dateOfBirth = moment(this.staff.dateOfBirth).format('YYYY-MM-DD');
      this.subscriptionList.push(
        this.staffService.updateStaff(this.staff).subscribe((staff) => {
          this.staff = staff;
          this.toastr.success('Staff Profile Updated', 'Success', {closeButton: true});
        }, (error) => {
          this.toastr.error(error, 'Error', {closeButton: true});
        })
      );
    }
  }

  changePassword() {
    if (!this.currentPassword.trim()) {
      this.toastr.error('Please Enter Current Password', 'Error', {closeButton: true});
    } else if (!this.newPassword.trim()) {
      this.toastr.error('Please Enter New Password', 'Error', {closeButton: true});
    } else if (!this.newPass.trim()) {
      this.toastr.error('Please Repeat New Password', 'Error', {closeButton: true});
    } else if (this.newPass.trim() !== this.newPassword.trim()) {
      this.toastr.error('Please Ensure Same New Password is Repeated', 'Error', {closeButton: true});
    } else {
      this.subscriptionList.push(
        this.settingService.changePassword({
          currentPassword: this.currentPassword,
          newPassword: this.newPassword
        }).subscribe(data => {
          this.currentPassword = '';
          this.newPassword = '';
          this.newPass = '';
          this.toastr.success('Password Changed SuccessFully', 'Success', {closeButton: true});
        }, err => {
          this.toastr.error(err, 'Error', {closeButton: true});
        })
      );
    }
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach(s => s.unsubscribe());
    this.subscriptionList = [];
  }

}
