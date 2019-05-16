import { Component, OnInit } from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';

@Component({
  selector: 'app-general',
  templateUrl: './general.component.html',
  styleUrls: ['./general.component.scss']
})
export class GeneralComponent implements OnInit {
  uc;
  schoolInfoId;
  schoolId;
  moment = moment;
  institute;
  school;
  schoolInfo;
  userType;
  editInsti = false;
  editSchool = false;
  editSchInfo = false;

  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.userType = this.uc.currentUser.type;
    this.schoolId = this.uc['currentAcademicSession'].schoolInfo.school.id;
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.initializeSettings();
    }
  }

  initializeSettings() {
    forkJoin(
      this.settingsService.getSchoolInfoById(this.schoolInfoId),
      this.settingsService.getConfigSettingsForSchoolByType(this.schoolId, 'STAFF_ATTENDANCE'),
      this.settingsService.getConfigSettingsForSchoolByType(this.schoolId, 'STAFF_PAYROLL'),
    ).subscribe(([r1, r2, r3]) => {
      this.institute = r1['school']['institute'];
      this.school = r1['school'];
      this.schoolInfo = r1;
    });
  }

}
