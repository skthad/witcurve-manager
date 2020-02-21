import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {SurveyFormComponent} from '../surveyform.component';
import {SurveyFormService} from '../../../_service/surveyForm.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-create-question-Dialog-section',
  templateUrl: './create-questionDialog.component.html',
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
  radioData;
  radioNumber = 1;
  allowNewRadioOption = true;

  constructor(public dialogRef: MatDialogRef<SurveyFormComponent>,
              private surveyFormService: SurveyFormService,
              private toastr: ToastrService,
              @Inject(MAT_DIALOG_DATA) public data: any) {
    dialogRef.disableClose = true;

  }

  ngOnInit() {
    this.sectionId = this.data.sectionId;
    this.surveyFormService.getBySectionId(this.sectionId).subscribe(r1 => {
      this.questionsInSection = r1;
      // console.log(r1);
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
    this.showQuestionTypeSection = !this.showQuestionTypeSection;
    // if (type === 'MULTIPLE_CHOICE') {
    //   this.radioOptions.length = 1;
    // }
  }

  // addNewOption() {
  //   // this.radioNumber++;
  //   // this.radioOptions.length = this.radioNumber;
  //   for (let i = 0; i < this.radioOptions.length; i++) {
  //     this.newQuestion.options[this.radioNumber] = this.radioOptions[i];
  //
  //   }
  //   this.radioNumber++;
  //
  //   this.radioData = null;
  //   this.radioOptions.length = this.radioNumber;
  //   console.log(this.newQuestion);
  // }

  onSavingQuestion() {
    if (this.newQuestion.type === 'MULTIPLE_CHOICE') {

    }
    if (this.firstQuestion) {
      this.newQuestion.order = 1;
    }

    if (!this.firstQuestion) {
      for (let i = 0; i < this.questionsInSection.length; i++) {
        if (this.questionsInSection[i].order >= this.questionNumber) {
          this.questionNumber = this.questionsInSection[i].order;
          console.log(this.questionNumber);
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

  onCancelling() {
    this.dialogRef.close();
  }
}
