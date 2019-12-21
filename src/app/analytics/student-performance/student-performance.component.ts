import {AfterViewInit, Component, NgZone, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import * as moment from 'moment';
import {AuthenticationService} from '../../_service/auth.service';
import {ExamService} from '../../_service/exam.service';
import {chartWithAverageLine} from './chart-data';
import {AnalyticsService} from '../../_service/analytics.service';
import {GlobalService} from '../../_service/global.service';
import * as am4core from '@amcharts/amcharts4/core';
import * as am4charts from '@amcharts/amcharts4/charts';
import am4themes_animated from '@amcharts/amcharts4/themes/animated';

am4core.useTheme(am4themes_animated);

@Component({
  selector: 'app-student-performance',
  templateUrl: './student-performance.component.html',
  styleUrls: ['./student-performance.component.scss']
})
export class StudentPerformanceComponent implements OnInit, AfterViewInit, OnDestroy {

  constructor(private authService: AuthenticationService,
              private globalService: GlobalService,
              private examService: ExamService,
              private analyticsService: AnalyticsService,
              private formBuilder: FormBuilder,
              private zone: NgZone) { }


  hide = true;
  private amChart: am4charts.XYChart;

  chart = chartWithAverageLine;
  formGroup: FormGroup;
  baseClassList = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'LKG', 'UKG', 'NURSERY'];
  schoolClassList: any[] = [];
  startDate: any;
  endDate: any;
  schoolInfoId: any;
  userContext: any;
  examsData: Array<any> = [{}];
  examSubjects: any[] = [];
  sectionPerformanceData: any[] = [];

  ngOnInit() {
    this.userContext = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    this.startDate = new Date(new Date().getFullYear(), 0, 1);
    this.endDate = new Date(new Date().getFullYear() + 1, 0, 1);
    this.getStandardList();
    this.formGroup = this.formBuilder.group({
      // examName: ['', Validators.required],
      selectedGrade: ['', Validators.required],
      selectedExam: ['', Validators.required],
      selectedSubject: ['']
    });
  }

  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      const chart = am4core.create('chartdiv', am4charts.XYChart);

      chart.paddingRight = 20;

      const data = [];
      let visits = 10;
      for (let i = 1; i < 366; i++) {
        visits += Math.round((Math.random() < 0.5 ? 1 : -1) * Math.random() * 10);
        data.push({ date: new Date(2018, 0, i), name: 'name' + i, value: visits });
      }

      chart.data = data;

      const dateAxis = chart.xAxes.push(new am4charts.DateAxis());
      dateAxis.renderer.grid.template.location = 0;

      const valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
      valueAxis.tooltip.disabled = true;
      valueAxis.renderer.minWidth = 35;

      const series = chart.series.push(new am4charts.LineSeries());
      series.dataFields.dateX = 'date';
      series.dataFields.valueY = 'value';

      series.tooltipText = '{valueY.value}';
      chart.cursor = new am4charts.XYCursor();

      const scrollbarX = new am4charts.XYChartScrollbar();
      scrollbarX.series.push(series);
      chart.scrollbarX = scrollbarX;

      this.amChart = chart;
    });
  }

  getStandardList() {
    this.globalService.getStandardListForSchoolInfo().subscribe((res) => {
      let responseBody: any;
      responseBody = res;
      this.schoolClassList = [];
      responseBody.forEach(element => {
        if (this.baseClassList.indexOf(element.grade) !== -1) {
          this.schoolClassList.push(element.grade);
        }
      });
      const x = (names) => names.filter((v, i) => names.indexOf(v) === i);
      this.schoolClassList = x(this.schoolClassList);
    });
  }

  getExams() {
    if (this.formGroup.value.grade) {
      const schoolInfo = {
        startDate: moment(this.startDate).format('YYYY-MM-DD'),
        endDate: moment(this.endDate).format('YYYY-MM-DD'),
        schoolInfo: this.schoolInfoId,
        grade: this.formGroup.value.grade
      };
      this.examService.getExamsBySchoolInfoAndGrade(schoolInfo).subscribe((data) => {
        this.examsData = data;
      });

    }
  }

  getExamCourseDetails() {
    this.examService.getExamCourseDetailsByGradeAndExamId(this.formGroup.value.grade, this.formGroup.value.selectedExam)
      .subscribe(res => {
      this.examSubjects = res.map(exam => exam.course.masterSubject);
    });
  }

  onGradeChange() {
    this.getExams();
  }

  onExamChange() {
    this.getExamCourseDetails();
    this.analyticsService.getSectionPerformanceForExam(this.formGroup.value.selectedExam).subscribe(res => {
      this.sectionPerformanceData = res;
      const classAverage = this.sectionPerformanceData.map(section => section.averageScore)
        .reduce((a, b) => a + b || 0) / this.sectionPerformanceData.length;
      this.chart.data = res.map(section => [section.sectionName, section.averageScore, classAverage]);
    });
  }

  onSubjectChange() {
    if (this.formGroup.value.selectedSubject) {
      const chartData = [];
      for (const sectionPerformance of this.sectionPerformanceData) {
        const subjectPerformance = sectionPerformance.subjectPerformances
          .filter(x => x.subjectName === this.formGroup.value.selectedSubject)[0];
        chartData.push([sectionPerformance.sectionName, subjectPerformance.averageScore, 0]);
      }
      const classAverage = chartData.map(data => data[1])
        .reduce((a, b) => a + b || 0) / this.sectionPerformanceData.length;

      this.chart.data = chartData.map(data => [data[0], data[1], classAverage]);
    } else {
      this.onExamChange();
    }
  }

  showChart() {
    return this.formGroup.value.grade && this.formGroup.value.selectedExam;
  }

  ngOnDestroy() {
    this.zone.runOutsideAngular(() => {
      if (this.amChart) {
        this.amChart.dispose();
      }
    });
  }
}
