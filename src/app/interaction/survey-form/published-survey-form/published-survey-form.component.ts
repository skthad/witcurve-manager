import {Component, Input, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {AuthenticationService} from '../../../_service/auth.service';
import {ToastrService} from 'ngx-toastr';
import {SurveyFormService} from '../../../_service/survey-form.service';
import {forkJoin} from 'rxjs';
import * as am4core from '@amcharts/amcharts4/core';
import * as am4charts from '@amcharts/amcharts4/charts';

@Component({
  selector: 'published-survey-form',
  templateUrl: './published-survey-form.component.html',
  styleUrls: ['../survey-form.component.scss']
})
export class PublishedSurveyFormComponent implements OnInit {
  @Input() userContext;
  @Input() schoolInfoId;
  @Input() formId;
  @Input() formDetails;
  responsesCount = 3;
  userId;

  trueFalseData = [{
    'option': 'Below 18',
    'value': 501.9
  }, {
    'option': 'Below 40',
    'value': 301.9
  }];

  constructor(private toastr: ToastrService,
              private surveyFormService: SurveyFormService) {
  }

  ngOnInit(): void {
    console.log(this.userContext);
    this.userId = this.userContext.currentUser.id;
    this.getFormQuestionsAndAnswers();
  }

  getFormQuestionsAndAnswers() {
    console.log(this.formDetails);
    forkJoin(
      this.surveyFormService.getFormSummary(this.formId),
      this.surveyFormService.getQuestionsByFormId(this.formId),
      this.surveyFormService.getAnswersByFormId(this.formId, this.userId),
    ).subscribe(([r1, r2, r3]) => {
      this.createPieChart(this.trueFalseData, 'question-1', 'option', 'value');
      console.log(r1);
      console.log(r2);
      console.log(r3);
    });
  }

  createPieChart(data, chartId, categoryName, valueName) {
    const chart = am4core.create(chartId, am4charts.PieChart);
    chart.data = data;
    const pieSeries = chart.series.push(new am4charts.PieSeries());
    pieSeries.dataFields.value = valueName;
    pieSeries.dataFields.category = categoryName;
  }

  tabChanged(ev) {
    if (ev.index === 0) {
      console.log('first page');
    } else if (ev.index === 1) {
      console.log('second page');
    }
  }
}
