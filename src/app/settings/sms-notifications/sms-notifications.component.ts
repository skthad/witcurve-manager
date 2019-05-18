import { Component, OnInit } from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';

@Component({
  selector: 'app-sms-notifications',
  templateUrl: './sms-notifications.component.html',
  styleUrls: ['./sms-notifications.component.scss']
})
export class SmsNotificationsComponent implements OnInit {
  uc;
  userType;
  schoolId;
  smsConfigSettings;

  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.userType = this.uc.currentUser.type;
    this.schoolId = this.uc['currentAcademicSession'].schoolInfo.school.id;
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.settingsService.getConfigSettingsForSchoolByType(this.schoolId, 'SMS_NOTIFICATION').subscribe(data => {
        this.smsConfigSettings = data;
      });
    }
  }

  updateSMSPreferences() {
    this.settingsService.updateConfigSettingsForSchool(this.schoolId, this.smsConfigSettings).subscribe(data => {
      this.toastr.success('SMS Preferences Updated', 'Success', {closeButton: true});
    }, err => {
      this.toastr.error(err, 'Error', {closeButton: true});
    });
  }

}
