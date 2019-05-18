import { Component, OnInit } from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {GlobalService} from '../../_service/global.service';
import {SettingsService} from '../../_service/settings.service';

@Component({
  selector: 'app-email-notifications',
  templateUrl: './email-notifications.component.html',
  styleUrls: ['./email-notifications.component.scss']
})
export class EmailNotificationsComponent implements OnInit {
  uc;
  userType;
  schoolId;
  emailConfigSettings;

  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private globalService: GlobalService,
              private settingsService: SettingsService) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.userType = this.uc.currentUser.type;
    this.schoolId = this.uc['currentAcademicSession'].schoolInfo.school.id;
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.settingsService.getConfigSettingsForSchoolByType(this.schoolId, 'EMAIL_NOTIFICATION').subscribe(data => {
        this.emailConfigSettings = data;
      });
    }
  }

  updateEmailPreferences() {
    this.settingsService.updateConfigSettingsForSchool(this.schoolId, this.emailConfigSettings).subscribe(data => {
      this.toastr.success('Email Preferences Updated', 'Success', {closeButton: true});
    }, err => {
      this.toastr.error(err, 'Error', {closeButton: true});
    });
  }

}
