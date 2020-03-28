import {Component, Input, OnDestroy, OnInit} from '@angular/core';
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
export class PublishedSurveyFormComponent implements OnInit, OnDestroy {
  @Input() userContext;
  @Input() schoolInfoId;
  @Input() formId;
  @Input() formDetails;
  responsesCount;
  userId;
  questionsArray = [];
  questions = {};
  allCharts = [];

  constructor(private toastr: ToastrService,
              private surveyFormService: SurveyFormService) {
  }

  ngOnInit(): void {
    this.userId = this.userContext.currentUser.id;
    this.getFormQuestionsAndAnswers();
  }

  getFormQuestionsAndAnswers() {
    forkJoin(
      this.surveyFormService.getQuestionsByFormId(this.formId),
      this.surveyFormService.getFormSummary(this.formId),
      this.surveyFormService.getSurveySumissionWithAnswersByFormId(this.formId, 0),
    ).subscribe(([r1, r2, r3]) => {
      this.questionsArray = r1;
      r1.map((ques) => {
        this.questions[ques.id] = ques;
        if (r2 && r2[ques.id]) {
          setTimeout(() => {
            this.drawChart(ques, r2[ques.id]);
          });
        }
        if (r3) {
          this.responsesCount = r3.totalElements;
        }
      });
    });
  }

  drawChart(question, map) {
    const {type, id} = question;
    const {mapOfAnswerAndCount} = map;
    switch (type) {
      case 'DICHOTOMOUS':
      case 'SINGLE_CHOICE':
        const keys = Object.keys(mapOfAnswerAndCount);
        const chartData = keys.map(key => {
          return {
            'NAME': key,
            'VALUE': mapOfAnswerAndCount[key],
          };
        });
        this.createPieChart(chartData, `question-${id}`, 'NAME', 'VALUE');
        break;
      case 'MULTIPLE_CHOICE':
        const keys1 = Object.keys(mapOfAnswerAndCount);
        const barChartData = keys1.map(key => {
          return {
            'NAME': key,
            'VALUE': mapOfAnswerAndCount[key],
          };
        });
        this.createBarChart(barChartData, `question-${id}`, 'NAME', 'VALUE');
        break;
      case 'RATING':
        const ratingKeys = Object.keys(mapOfAnswerAndCount);
        const {options} = question;
        const ratingBarChartData = Object.keys(options).map(option => {
          return {
            'NAME': options[option],
            'VALUE': mapOfAnswerAndCount[option],
          };
        });
        this.createBarChart(ratingBarChartData, `question-${id}`, 'NAME', 'VALUE');
        break;
      default:
        break;
    }
  }

  createPieChart(data, chartId, categoryName, valueName) {
    const chart = am4core.create(chartId, am4charts.PieChart);
    chart.data = data;
    const pieSeries = chart.series.push(new am4charts.PieSeries());
    pieSeries.dataFields.value = valueName;
    pieSeries.dataFields.category = categoryName;
    this.allCharts.push(chart);
  }

  createBarChart(data, chartId, categoryName, valueName) {
    const chart = am4core.create(chartId, am4charts.XYChart);
// Add data
    chart.data = data;
    const categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = categoryName;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.cellStartLocation = 0.3;
    categoryAxis.renderer.cellEndLocation = 0.7;
    categoryAxis.renderer.minGridDistance = 30;

    const valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.renderer.grid.template.location = 0;

// Create series
    const series = chart.series.push(new am4charts.ColumnSeries());
    series.dataFields.valueY = valueName;
    series.dataFields.categoryX = categoryName;
    series.columns.template.tooltipText = '{categoryX}: [bold]{valueY}[/]';
    series.columns.template.fillOpacity = .8;

    const columnTemplate = series.columns.template;
    columnTemplate.strokeWidth = 1;
    columnTemplate.strokeOpacity = 1;
    this.allCharts.push(chart);
  }

  disposeChart() {
    this.allCharts.map(chart => {
      if (chart) {
        chart.dispose();
      }
    });
  }

  tabChanged(ev) {
    if (ev.index === 0) {
      console.log('first page');
    } else if (ev.index === 1) {
      console.log('second page');
    }
  }

  ngOnDestroy(): void {
    this.disposeChart();
  }

  endSurvey() {
    this.surveyFormService.updateSurveyFormStatus(this.formId, 'CLOSED').subscribe(() => {
      this.toastr.success('Survey Closed', 'Success');
    }, err => {
      this.toastr.error(err, 'Error');
    });
  }
}
