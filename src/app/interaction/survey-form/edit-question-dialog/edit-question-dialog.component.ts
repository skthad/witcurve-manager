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
  questionArray = [];
  questionId;
  radioOptions = [];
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
      console.log(this.questionsInSection);
      // for (let i = 0; i < this.questionsInSection.length; i++) {
      //   if (this.questionsInSection[i].id === this.sectionId) {
      //     this.question = this.questionsInSection[i];
      //   }
      // }
    });
  }

  optionChanged(question, option, num) {
    num = num + 1;
    // console.log(question.options[num], num);
    for (let i = 0; i < Object.keys(question.options).length; i++) {
      question.options[num] = option;
    }
    // console.log(question.options.1);
  }

  onUpdatingQuestion() {
    // // this.questionArray.push(this.question);
    console.log(this.questionsInSection);
    this.surveyFormService.updateQuestion(this.sectionId, this.questionsInSection).subscribe(() => {
      this.toastr.success('Question Updated', 'Success');
      this.dialogRef.close();
    }, (err) => {
      this.toastr.error(err, 'Error');
    });
  }

  ratingSubInputChange(question) {
    const {minRatingValue, maxRatingValue, interval} = question;
    if (minRatingValue !== null && maxRatingValue !== null && interval !== null) {
      if (!question.options) {
        question.options = {};
      }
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
