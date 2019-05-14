import { Component, OnInit } from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';

@Component({
  selector: 'app-school-info-settings',
  templateUrl: './school-info-settings.component.html',
  styleUrls: ['./school-info-settings.component.scss']
})
export class SchoolInfoSettingsComponent implements OnInit {
  uc;
  schoolInfoId;
  currentInsti;
  currentSchool;
  currentSchoolInfo;
  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      const instiMap = this.uc.instituteMap;
      if (this.schoolInfoId) {
        for (const i in instiMap) {
          for (const j in instiMap[i].schoolMap) {
            for (const schInfo of instiMap[i].schoolMap[j].schoolInfos) {
              if (schInfo.id == this.schoolInfoId) {
                this.currentInsti = instiMap[i];
                this.currentSchool = instiMap[i].schoolMap[j];
                this.currentSchoolInfo = schInfo;
              }
            }
          }
        }
      }
    }
  }

}
