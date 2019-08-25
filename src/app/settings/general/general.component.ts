import {Component, OnDestroy, OnInit} from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';
import {GlobalService} from '../../_service/global.service';
import {DomSanitizer} from '@angular/platform-browser';

@Component({
  selector: 'app-general',
  templateUrl: './general.component.html',
  styleUrls: ['./general.component.scss']
})
export class GeneralComponent implements OnInit, OnDestroy {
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
  attendanceSettings;
  editAS = false;
  gs;

  instituteLogo;

  subscriptionList = [];

  constructor(private authService: AuthenticationService,
              private router: Router,
              private toastr: ToastrService,
              private globalService: GlobalService,
              private settingsService: SettingsService,
              private sanitizer: DomSanitizer) {
    this.gs = this.globalService;
  }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.userType = this.uc.currentUser.type;
    this.schoolId = this.uc['currentAcademicSession'].schoolInfo.school.id;
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.initializeSettings();
      this.setInstituteLogo();
    }
  }

  setInstituteLogo() {
    this.subscriptionList.push(
      this.globalService.getInstituteLogoAttachment().subscribe(attachment => {
        this.subscriptionList.push(
          this.globalService.downloadAttachment(attachment[0]['id']).subscribe((file) => {
            this.instituteLogo = this.sanitizer.bypassSecurityTrustUrl(window.URL.createObjectURL(file));
          })
        );
      })
    );
  }

  initializeSettings() {
    this.subscriptionList.push(
      forkJoin(
        this.settingsService.getSchoolInfoById(this.schoolInfoId),
        this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'STAFF_ATTENDANCE'),
      ).subscribe(([r1, r2, ]) => {
        this.institute = r1['school']['institute'];
        this.school = r1['school'];
        this.schoolInfo = r1;
        this.attendanceSettings = r2;
      })
    );
  }

  updateAttendanceSettings() {
    this.subscriptionList.push(
      this.settingsService.updateConfigSettingsForSchool(this.schoolId, this.attendanceSettings).subscribe(data => {
        this.toastr.success('Attendance Settings Updated', 'Success', {closeButton: true});
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach(s => s.unsubscribe());
    this.subscriptionList = [];
  }

}
