import { Component, OnInit } from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';

@Component({
  selector: 'app-account-settings',
  templateUrl: './account-settings.component.html',
  styleUrls: ['./account-settings.component.scss']
})
export class AccountSettingsComponent implements OnInit {
  currentPassword = '';
  newPassword = '';
  newPass = '';

  constructor(private toastr: ToastrService, private settingService: SettingsService) { }

  ngOnInit() {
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
      });
    }
  }

}
