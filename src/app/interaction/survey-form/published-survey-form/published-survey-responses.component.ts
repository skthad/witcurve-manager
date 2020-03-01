import {Component, Input, OnInit} from '@angular/core';
import {forkJoin} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {SurveyFormService} from '../../../_service/survey-form.service';

@Component({
  selector: 'published-survey-form-responses',
  templateUrl: './published-survey-responses.component.html',
  styleUrls: ['../survey-form.component.scss']
})
export class PublishedSurveyResponsesComponent implements OnInit {
  @Input() formId;
  @Input() questions;
  @Input() formDetails;
  page = 0;
  size = 1;
  totalElements = 0;
  sectionsAndQuestions = [];
  questionIdWithUserIdAndAnswers = {};
  user = {};

  constructor(private toastr: ToastrService,
              private surveyFormService: SurveyFormService) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    forkJoin(
      this.surveyFormService.getQuestionsByFormId(this.formId),
      this.surveyFormService.getSurveySumissionWithAnswersByFormId(this.formId, this.page),
    ).subscribe(([r1, r2]) => {
      this.sectionsAndQuestions = r1;
      const {userId, userName, answers} = r2.content[0];
      this.questionIdWithUserIdAndAnswers[userId] = {};
      answers.map(ans => {
        this.questionIdWithUserIdAndAnswers[userId][ans.questionId] = ans;
      });
      this.user = {
        userName: userName,
        id: userId,
      };
      this.totalElements = r2.totalElements;
    });
  }

  getAnswer(question) {
    const {type, id} = question;
    switch (type) {
      case 'SHORT_ANSWER':
      case 'LONG_ANSWER':
      case 'SINGLE_CHOICE':
      case 'DICHOTOMOUS':
      case 'RATING':
        if (this.questionIdWithUserIdAndAnswers[this.user['id']] && this.questionIdWithUserIdAndAnswers[this.user['id']][id]
          && this.questionIdWithUserIdAndAnswers[this.user['id']][id]['answers']) {
          return this.questionIdWithUserIdAndAnswers[this.user['id']][id]['answers'][0];
        } else {
          return 'N/A';
        }
      case 'MULTIPLE_CHOICE':
        if (this.questionIdWithUserIdAndAnswers[this.user['id']] && this.questionIdWithUserIdAndAnswers[this.user['id']][id]
          && this.questionIdWithUserIdAndAnswers[this.user['id']][id]['answers']) {
          return this.questionIdWithUserIdAndAnswers[this.user['id']][id]['answers'];
        } else {
          return 'N/A';
        }
      default:
        return 'N/A';
    }
  }

  pageChanged(d) {
    const {pageIndex} = d;
    this.page = pageIndex;
    this.getData();
  }
}
