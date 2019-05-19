import { Component, OnInit } from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent implements OnInit {
  uc;
  userType;
  schoolId;
  emailConfigSettings = [];
  smsConfigSettings = [];
  pushConfigSettings = [];

  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.userType = this.uc.currentUser.type;
    this.schoolId = this.uc['currentAcademicSession'].schoolInfo.school.id;
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'SMS_NOTIFICATION,EMAIL_NOTIFICATION').subscribe(data => {
        for (const csu of data) {
          csu.value = csu.fieldValue === 'TRUE' ? true : false;
          if (csu.configType === 'SMS_NOTIFICATION') {
            this.smsConfigSettings.push(csu);
          } else if (csu.configType === 'EMAIL_NOTIFICATION') {
            this.emailConfigSettings.push(csu);
          } else {
            this.pushConfigSettings.push(csu);
          }
        }
      });
    }
  }

  toggleValue(cnu) {
    cnu['fieldValue'] = cnu.value ? 'TRUE' : 'FALSE';
  }

  updateSMSPreferences() {
    this.settingsService.updateConfigSettingsForSchool(this.schoolId, this.smsConfigSettings.concat(this.emailConfigSettings))
      .subscribe(data => {
      this.toastr.success('SMS Preferences Updated', 'Success', {closeButton: true});
    }, err => {
      this.toastr.error(err, 'Error', {closeButton: true});
    });
  }

}
