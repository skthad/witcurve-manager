import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {SurveyFormComponent} from '../survey-form.component';
import {SurveyFormService} from '../../../_service/survey-form.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-create-question-Dialog-section',
  templateUrl: './create-question-dialog.component.html',
})

export class CreateQuestionDialogComponent implements OnInit {
questionsInSection = [];
  newQuestion;
  showQuestionTypeSection = false;
  questionNumber = 0;
  questionArray = [];
  firstQuestion = false;
  sectionId;
  radioOptions = [];

  constructor(public dialogRef: MatDialogRef<SurveyFormComponent>,
              private surveyFormService: SurveyFormService,
              private toastr: ToastrService,
              @Inject(MAT_DIALOG_DATA) public data: any) {
    dialogRef.disableClose = true;

  }

  ngOnInit() {
    this.sectionId = this.data.sectionId;
    this.surveyFormService.getQuestionsBySectionId(this.sectionId).subscribe(r1 => {
      this.questionsInSection = r1;
      if (this.questionsInSection.length === 0) {
        this.firstQuestion = true;
      }
    });

    this.newQuestion = {
      'name': '',
      'type': '',
      'required': false
    };
  }

  questionTypeChanged(type) {
    this.showQuestionTypeSection = true;
    this.newQuestion.name = '';
    this.newQuestion.required = false;
    this.radioOptions = [];
    this.newQuestion.options = {};
    if (type === 'MULTIPLE_CHOICE') {
      this.radioOptions.push('option 1');
      this.radioOptions.push('option 2');
      this.newQuestion.options[0] = 'option 1';
      this.newQuestion.options[1] = 'option 2';
    } else if (type === 'SINGLE_CHOICE') {
      this.radioOptions.push('option 1');
      this.newQuestion.options[0] = 'option 1';
    } else if (type === 'RATING') {
      this.newQuestion.interval = 1;
      this.newQuestion.minRatingValue = 1;
      this.newQuestion.maxRatingValue = 5;
      this.ratingSubInputChange(this.newQuestion);
    }
  }

  optionChanged(option , index) {
    if (option !== '') {
      this.radioOptions[index] = option;
    }
    if (option === '') {
      this.radioOptions[index] = 'option' + index;
    }
  }

  removeOption(index) {
    if (index > 0) {
      const existingOptions = [];
      Object.keys(this.newQuestion.options).map(optionKey => {
        existingOptions.push(this.newQuestion.options[optionKey]);
      });
      console.log(existingOptions);
      this.radioOptions.splice(index, 1);
      existingOptions.splice(index, 1);
      this.newQuestion.options = {};
      existingOptions.map((option, i) => {
        this.newQuestion.options[i] = option;
      });
    }
  }

  addNewRadioButton() {
    this.radioOptions.push('option ' + (this.radioOptions.length + 1));
    this.newQuestion.options[this.radioOptions.length - 1] = '';
  }

  onSavingQuestion() {
    this.showQuestionTypeSection = false;
    if (this.newQuestion.type === 'MULTIPLE_CHOICE') {
      this.newQuestion.options = {};
      for (let i = 0; i < this.radioOptions.length; i++) {
        this.newQuestion.options[i + 1] = this.radioOptions[i];
      }
    }

    if (this.newQuestion.type === 'SINGLE_CHOICE') {
      this.newQuestion.options = {};
      for (let i = 0; i < this.radioOptions.length; i++) {
        this.newQuestion.options[i + 1] = this.radioOptions[i];
      }
    }

    if (this.firstQuestion) {
      this.newQuestion.order = 1;
    }

    if (!this.firstQuestion) {
      for (let i = 0; i < this.questionsInSection.length; i++) {
        if (this.questionsInSection[i].order >= this.questionNumber) {
          this.questionNumber = this.questionsInSection[i].order;
        }
      }
      this.newQuestion.order = this.questionNumber + 1;
    }

    this.questionArray.push(this.newQuestion);
    this.surveyFormService.saveQuestion(this.data.sectionId, this.questionArray).subscribe(data => {
      this.toastr.success('Question Saved', 'Success');
      this.dialogRef.close();
    }, (err) => {
      this.toastr.error(err , 'Error');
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
    this.showQuestionTypeSection = false;
    this.dialogRef.close();
  }
}
