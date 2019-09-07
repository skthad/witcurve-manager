import {Component, OnInit} from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import {ConfirmationDialogComponent} from '../../shared/confirmation-dialog/confirmation-dialog.component';
import {MatDialog} from '@angular/material';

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
  gradingScaleColor;
  color;

  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService, public dialog: MatDialog) {
  }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolId = this.uc['currentAcademicSession'].schoolInfo.school.id;
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      forkJoin(
        this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_METHOD'),
        this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_SCALE'),
        this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_SCALE_COLOR')
      ).subscribe(([r1, r2, r3]) => {
        this.gradingType = r1[0];
        this.gradingScale = r2;
        this.gradingScaleColor = r3;
      });
    }
  }

  addRow() {
    this.gradingScale.push({
      'schoolId': this.schoolId,
      'configType': 'GRADING_SCALE',
      'fieldType': 'STRING',
      'fieldName': 'GRADE',
      'displayFieldName': '',
      'fieldValue': '',
      'displayOrder': this.gradingScale[this.gradingScale.length - 1].displayOrder + 1
    });
    this.gradingScaleColor.push({
      'schoolId': this.schoolId,
      'configType': 'GRADING_SCALE_COLOR',
      'fieldType': 'STRING',
      'fieldName': 'GRADE_COLOR',
      'displayFieldName': '',
      'fieldValue': '#ffffff',
      'displayOrder': this.gradingScale[this.gradingScale.length - 1].displayOrder + 1
    });
  }

  deleteRow(i) {
    const gs = this.gradingScale[i];
    const gsc = this.gradingScaleColor[i];
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm deletion of this Grade',
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (gs.id) {
          this.settingsService.deleteConfigSettingsById(this.schoolId, gs.id).subscribe(data => {
            this.gradingScale.splice(i, 1);
            for (let index = i; index < this.gradingScale.length; index++) {
              this.gradingScale[index].displayOrder--;
            }
            this.toastr.success('Grade Deleted', 'Success', {closeButton: true});
          }, err => {
            this.toastr.error(err, 'Error', {closeButton: true});
          });
        } else {
          this.gradingScale.splice(i, 1);
          for (let index = i; index < this.gradingScale.length; index++) {
            this.gradingScale[index].displayOrder--;
          }
        }

        if (gsc.id) {
          this.settingsService.deleteConfigSettingsById(this.schoolId, gsc.id).subscribe(data => {
            this.gradingScaleColor.splice(i, 1);
            for (let index = i; index < this.gradingScaleColor.length; index++) {
              this.gradingScaleColor[index].displayOrder--;
            }
          });
        } else {
          this.gradingScaleColor.splice(i, 1);
          for (let index = i; index < this.gradingScaleColor.length; index++) {
            this.gradingScaleColor[index].displayOrder--;
          }
        }
      }
    });
  }

  saveRow(i) {
    const gs = this.gradingScale[i];
    const gsc = this.gradingScaleColor[i];
    if (gs.id) {
      forkJoin(
        this.settingsService.updateConfigSettingsForSchool(this.schoolId, gs),
        this.settingsService.updateConfigSettingsForSchool(this.schoolId, gsc),
      ).subscribe(([r1, r2]) => {
        this.toastr.success('Grade Config Saved', 'Success', {closeButton: true});
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    } else {
      forkJoin(
        this.settingsService.createConfigSettingsForSchool(this.schoolId, gs),
        this.settingsService.updateConfigSettingsForSchool(this.schoolId, gsc),
      ).subscribe(([r1, r2]) => {
        this.toastr.success('Grade Config Saved', 'Success', {closeButton: true});
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    }
  }

  /*saveGradeDefinition() {
    const create = [];
    const update = []
    for (const gs of this.gradingScale) {
      if (gs.id) {
        update.push(gs);
      } else {
        create.push(gs);
      }
    }

    if (this.gradingType.id) {
      update.push(this.gradingType);
    } else {
      create.push(this.gradingType);
    }

    const reqs = [];
    for (const c of create) {
      reqs.push(this.settingsService.createConfigSettingsForSchool(this.schoolId, c));
    }

    for (const u of update) {
      reqs.push(this.settingsService.updateConfigSettingsForSchool(this.schoolId, u));
    }

    forkJoin(
      reqs
    ).subscribe(data => {
      this.toastr.success('Grade Config Saved', 'Success', {closeButton: true});
    }, err => {
      this.toastr.error(err, 'Error', {closeButton: true});
    });
  }*/

}
