import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {SurveyFormComponent} from '../surveyform.component';
import {SurveyFormService} from '../../../_service/surveyForm.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-create-survey-section',
  templateUrl: './create-sectionDialog.component.html',
})

export class CreateSectionDialogComponent implements OnInit {
  selectedFormDetails;
  rowNumber;
  sectionName;
  constructor(public dialogRef: MatDialogRef<SurveyFormComponent>,
              private surveyFormService: SurveyFormService,
              private toastr: ToastrService,
              @Inject(MAT_DIALOG_DATA) public data: any) {
    dialogRef.disableClose = true;
  }
  ngOnInit() {
    this.selectedFormDetails = this.data.selectedFormDetails;
    this.rowNumber = this.data.order;
    // if (this.rowNumber !== 0) {
    //       for (let i = 0; i < this.selectedFormDetails.sections.length; i++) {
    //         if (this.rowNumber === this.selectedFormDetails.sections[i].order) {
    //           this.sectionName = this.selectedFormDetails.sections[i].name;
    //         }
    //       }
    //     }
  }

  onSavingSection() {
    if (this.rowNumber !== 0) {
      for (let i = 0; i < this.selectedFormDetails.sections.length; i++) {
        if (this.rowNumber === this.selectedFormDetails.sections[i].order) {
          this.surveyFormService.updateSurveySection(this.selectedFormDetails.sections[i]).subscribe(() => {
            this.toastr.success('Name updated', 'Success');
            this.dialogRef.close(this.selectedFormDetails.id);
          }, (err) => {
            this.toastr.error(err, 'Error');
          });
        }
      }
    }
  }
  OnCancelling() {
    this.dialogRef.close(this.selectedFormDetails.id);
  }
}
