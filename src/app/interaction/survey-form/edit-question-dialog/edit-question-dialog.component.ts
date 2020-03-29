import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {SurveyFormComponent} from '../survey-form.component';
import {SurveyFormService} from '../../../_service/survey-form.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-edit-question-Dialog-section',
  templateUrl: './edit-question-dialog.component.html',
})

export class EditQuestionDialogComponent implements OnInit {
  sectionId;
  questionsInSection = [];
  question = [];
  questionId;

  constructor(public dialogRef: MatDialogRef<SurveyFormComponent>,
              private surveyFormService: SurveyFormService,
              private toastr: ToastrService,
              @Inject(MAT_DIALOG_DATA) public data: any) {
    dialogRef.disableClose = true;
  }

  ngOnInit() {
    this.sectionId = this.data.sectionId;
    this.questionId = this.data.questionId;
    this.surveyFormService.getQuestionsBySectionId(this.sectionId).subscribe(r1 => {
      this.questionsInSection = r1;
    });
  }

  getKeys(obj) {
    if (obj) {
      return Object.keys(obj);
    }
    return [];
  }

  optionChanged(question, option, num) {
    num = num + 1;
    for (let i = 0; i < Object.keys(question.options).length; i++) {
      question.options[num] = option;
    }
  }

  onUpdatingQuestion() {
    this.surveyFormService.updateQuestion(this.sectionId, this.questionsInSection).subscribe(() => {
      this.toastr.success('Question Updated', 'Success');
      this.dialogRef.close('data');
    }, (err) => {
      this.toastr.error(err, 'Error');
    });
  }

  ratingSubInputChange(question) {
    const {minRatingValue, maxRatingValue, interval} = question;
    if (minRatingValue !== null && maxRatingValue !== null && interval !== null) {
      question.options = {};
      if (minRatingValue < maxRatingValue && interval <= (maxRatingValue - minRatingValue)) {
        for (let i = minRatingValue; i <= maxRatingValue; i += interval) {
          question.options[i] = null;
        }
      }
    }
  }

  changeOption(option, question) {
    question.options[option.key] = option.value;
  }

  onCancelling() {
    this.dialogRef.close();
  }
}
