import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {SurveyFormComponent} from '../survey-form.component';
import {SurveyFormService} from '../../../_service/survey-form.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-create-survey-section',
  templateUrl: './create-section.component.html',
})

export class CreateSectionComponent implements OnInit {
  selectedFormDetails;
  newSection;
  firstSection = false;
  maxValueOfOrderInSection = 0;

  constructor(public dialogRef: MatDialogRef<SurveyFormComponent>,
              private surveyFormService: SurveyFormService,
              private toastr: ToastrService,
              @Inject(MAT_DIALOG_DATA) public data: any) {
    dialogRef.disableClose = true;

  }

  ngOnInit() {
    this.selectedFormDetails = this.data.selectedFormDetails;
    if (this.selectedFormDetails.sections.length === 0) {
      this.firstSection = true;
    }
    this.newSection = {
      'name': '',
      'formId': this.selectedFormDetails.id,
    };
  }

  onSavingSection() {
    if (this.firstSection) {
      this.newSection.order = 1;
    }
    if (!this.firstSection) {
      for (let i = 0; i < this.selectedFormDetails.sections.length; i++) {
        if (this.maxValueOfOrderInSection < this.selectedFormDetails.sections[i].order) {
          this.maxValueOfOrderInSection = this.selectedFormDetails.sections[i].order;
        }
      }
      this.newSection.order = this.maxValueOfOrderInSection + 1;
    }
    console.log(this.newSection);
    this.surveyFormService.createSection(this.newSection).subscribe(() => {
      this.toastr.success('Section created', 'Success');
      this.dialogRef.close(this.selectedFormDetails.id);
    }, (err) => {
      this.toastr.error(err, 'Error');
    });
  }

  OnCancelling() {
    this.dialogRef.close(this.selectedFormDetails.id);
  }
}
