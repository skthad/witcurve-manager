import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {SurveyFormComponent} from '../survey-form.component';
import {SurveyFormService} from '../../../_service/survey-form.service';
import {ToastrService} from 'ngx-toastr';
import {GlobalService} from '../../../_service/global.service';

@Component({
  selector: 'app-edit-survey-section',
  templateUrl: './edit-section-dialog.component.html',
})

export class EditSectionDialogComponent implements OnInit {
  selectedFormDetails;
  rowNumber;

  constructor(public dialogRef: MatDialogRef<SurveyFormComponent>,
              private surveyFormService: SurveyFormService,
              private toastr: ToastrService,
              private globalService: GlobalService,
              @Inject(MAT_DIALOG_DATA) public data: any) {
    dialogRef.disableClose = true;
  }

  ngOnInit() {
    this.selectedFormDetails = this.globalService.copyObj(this.data.selectedFormDetails);
    this.rowNumber = this.data.order;
  }

  onSavingSection() {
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

  OnCancelling() {
    this.dialogRef.close();
  }
}
