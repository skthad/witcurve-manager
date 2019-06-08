import { Component, OnInit } from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import { forkJoin } from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';

@Component({
  selector: 'app-define-grades',
  templateUrl: './define-grades.component.html',
  styleUrls: ['./define-grades.component.scss']
})
export class DefineGradesComponent implements OnInit {
  uc;
  schoolInfoId;
  schoolId;
  gradingType;
  gradingScale;

  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolId = this.uc['currentAcademicSession'].schoolInfo.school.id;
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      forkJoin(
        this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_METHOD'),
        this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_SCALE')
      ).subscribe(([r1, r2]) => {
        this.gradingType = r1[0];
        this.gradingScale = r2;
      });
    }
  }

  addRow() {
    const length = this.gradingScale.length;
    this.gradingScale.push({
      'schoolId': this.schoolId,
      'configType': 'GRADING_SCALE',
      'fieldType': 'STRING',
      'fieldName': 'GRADE',
      'displayFieldName': '',
      'fieldValue': '',
      'displayOrder': length
    });
  }

  saveGradeDefinition() {

  }

}
