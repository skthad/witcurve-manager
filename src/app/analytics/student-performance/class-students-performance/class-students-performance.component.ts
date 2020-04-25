import {AfterViewInit, Component, NgZone, OnDestroy, OnInit} from '@angular/core';
import * as am4core from '@amcharts/amcharts4/core';
import * as am4charts from '@amcharts/amcharts4/charts';
import am4themes_animated from '@amcharts/amcharts4/themes/animated';
import {ActivatedRoute, Router} from '@angular/router';
import {GlobalConstantsService} from '../../../_service/global-constants.service';
import {StaffService} from '../../../_service/staff.service';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {forkJoin} from 'rxjs';
import {ExamService} from '../../../_service/exam.service';
import {AuthenticationService} from '../../../_service/auth.service';
import * as moment from 'moment';
import {GlobalService} from '../../../_service/global.service';
import {examsData, PeriodicTestsData} from '../chart-data';
am4core.useTheme(am4themes_animated);

@Component({
  selector: 'app-class-students-performance',
  templateUrl: './class-students-performance.component.html',
  styleUrls: ['../student-performance.component.scss']
})
export class ClassStudentsPerformanceComponent implements OnInit, AfterViewInit, OnDestroy {
  private amChart: am4charts.XYChart;

  userContext;
  schoolInfoId;
  startDate;
  endDate;

  grade;
  classesNames: any;
  selectedSection;
  selectedSubjects;
  metricSelected = 'EXAM';
  selectedExam;
  selectedPeriodicTest;
  selectedTest;
  selectedAssignment;
  selectedAnalyzeType = 'GRADE';
  updatedStudentList = [];
  gradeDiferentiate = {
    'A': '100 - 80 %',
    'B1': '70 - 80 %',
    'B2': '60 - 70 %',
    'C1': '50 - 60 %',
    'C2': '45 - 50 %',
    'D': '40 - 45 %',
    'E': '35 - 40 %',
    'F': '0 - 35 %',
  };
  percentageChartZoomStartIndex;
  percentageChartZoomEndIndex;

  examsList = examsData;
  periodicTestsList = PeriodicTestsData;
  courseList = [];
  sectionsList = [];
  barChartData = [];
  sectionTestOrAssignmentList = {};
  subscription;
  showTopAndBottom = true;

  constructor( private route: ActivatedRoute,
               private globalConstantsService: GlobalConstantsService,
               private zone: NgZone,
               private staffService: StaffService,
               private http: HttpClient,
               private examService: ExamService,
               private authenticationService: AuthenticationService,
               private globalService: GlobalService,
               private router: Router) {
    this.route.params.subscribe(params => {
      this.grade = params.class;
    });
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.classesNames = this.globalConstantsService.getClassWithNames();
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.startDate = moment(new Date(this.userContext.currentSessionStartDate)).format('YYYY-MM-DD');
      this.endDate = moment(this.userContext.currentSessionEndDate).format('YYYY-MM-DD');
      this.getInitialData();
    }
  }

  getInitialData() {
    this.sectionsList = [];
    forkJoin(
      this.examService.getAllExamsBySchoolInfoAndGrade(this.schoolInfoId, this.grade, this.startDate, this.endDate, ['RESULTS_DECLARED']),
      this.staffService.getPeriodicTestsBySchoolInfoIdAndGrades(this.schoolInfoId, this.grade, this.startDate, this.endDate),
      this.staffService.getCourseBySchoolInfoAndGrade(this.grade, this.schoolInfoId),
      this.globalService.getStandardListForSchoolInfo()
    ).subscribe((res) => {
      // this.examsList = res[0] && res[0].content ? res[0].content : [];
      // @ts-ignore
      // this.periodicTestsList = res[1] && res[1].content ? res[1].content : [];
      this.courseList = res[2];
      res[3].map((section) => {
        if (section.grade === this.grade) {
          this.sectionsList.push({
            section: section.section,
            id: section.id
          });
          this.formBarChartDate();
          this.clearFilter();
        }
      });
    });
  }

  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      // this.createAllSectionsBarChart();
    });
  }

  formBarChartDate() {
    const markTypes = ['Min', 'Avg', 'Max'];
    this.barChartData = [];
    markTypes.forEach((type) => {
      let min = 10;
      let max = 25;
      if (type === 'Avg') {
        min = 30;
        max = 45;
      } else if (type === 'Max') {
        min = 75;
        max = 90
      }
      const data = {};
      this.sectionsList.map((section) => {
        data[section.section] = this.randomIntFromInterval(min, max);
      })
      this.barChartData.push({
        'markType': type,
        ...data
      })
    })
  }

  createAllSectionsBarChart() {
    const chart = am4core.create('chartdiv', am4charts.XYChart);

    chart.paddingRight = 20;

    chart.data = this.barChartData;

    // Create axes
    const categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = 'markType';
    categoryAxis.title.text = `${this.classesNames[this.grade]} Marks`;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.renderer.minGridDistance = 20;
    categoryAxis.renderer.cellStartLocation = 0.1;
    categoryAxis.renderer.cellEndLocation = 0.9;

    const valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.min = 0;
    valueAxis.title.text = 'Percentage (%)';
    this.sectionsList.map((section) => {
      const sec = section.section;
      this.createSeries(sec, sec, false, chart);
    });
    // Add legend
    chart.legend = new am4charts.Legend();
    chart.legend.position = 'right';

    const title = chart.titles.create();
    title.text = 'Min & Max Chart';
    title.fontSize = 25;
    title.marginBottom = 25;

    this.amChart = chart;
  }

  createSeries(field, name, stacked, chart) {
    const series = chart.series.push(new am4charts.ColumnSeries());
    series.dataFields.valueY = field;
    series.dataFields.categoryX = 'markType';
    series.name = name;
    series.columns.template.tooltipText = '{name}: [bold]{valueY}[/]%';
    series.stacked = stacked;
    series.columns.template.width = am4core.percent(95);
  }

  goToDashboard() {
    this.router.navigate([`/analytics/student_performance`]);
  }

  filterChanged() {
    this.selectedAnalyzeType = 'GRADE';
    this.showGradeChart();
    this.getTestsAndAssignments();
    this.updateGradePercentTableData(0, 100);
  }

  subjectChanged() {
    this.selectedAnalyzeType = 'GRADE';
    this.showGradeChart();
    this.getTestsAndAssignments();
    this.updateGradePercentTableData(0, 100);
  }

  metricTypeChanged() {
    this.selectedExam = null;
    this.selectedPeriodicTest = null;
    this.selectedTest = null;
    this.selectedAssignment = null;
  }

  periodicTestOrExamChanged() {
    this.selectedAnalyzeType = 'GRADE';
    this.showGradeChart();
    this.updateGradePercentTableData(0, 100);
  }

  getTestsAndAssignments() {
    if (this.selectedSection && this.selectedSubjects &&
      (!this.sectionTestOrAssignmentList[this.selectedSection] ||
        !this.sectionTestOrAssignmentList[this.selectedSection][this.selectedSubjects])) {
      forkJoin(
        this.staffService.getTestsForStandardAndCourseInDateRangeAndPage(null, this.selectedSection,
          this.selectedSubjects, this.startDate, this.endDate),
        this.staffService.getAssignmentsForStandardAndCourseInDateRangeAndPage(null, this.selectedSection,
          this.selectedSubjects, this.startDate, this.endDate)
      ).subscribe((res) => {
        if (!this.sectionTestOrAssignmentList[this.selectedSection]) {
          this.sectionTestOrAssignmentList[this.selectedSection] = {};
        }
        this.sectionTestOrAssignmentList[this.selectedSection][this.selectedSubjects] = {
          tests: res[0].content,
          assignments: res[1].content,
        };
      });
    }
  }

  disposeChart() {
    if (this.amChart) {
      this.amChart.dispose();
    }
  }

  showPercentageChart() {
    this.disposeChart();
    this.percentageChartZoomStartIndex = null;
    this.percentageChartZoomEndIndex = null;
    setTimeout(() => {

      const chart = am4core.create('grade-chartdiv', am4charts.XYChart);
      chart.paddingRight = 20;

      const data = [];
      for (let i = 0; i < 101; i++) {
        const students = Math.round(Math.random() * 10);
        data.push({ percentage: i, value: students });
      }
      chart.data = data;

      const categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
      categoryAxis.dataFields.category = 'percentage';
      categoryAxis.title.text = `Percentage (%)`;
      categoryAxis.renderer.grid.template.location = 0;
      categoryAxis.minZoomCount = 3;
      categoryAxis.renderer.minGridDistance = 80;

      const valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
      valueAxis.title.text = 'No. of students';
      valueAxis.tooltip.disabled = true;

      const series = chart.series.push(new am4charts.LineSeries());
      series.dataFields.categoryX = 'percentage';
      series.dataFields.valueY = 'value';
      series.tooltipText = '{valueY}';
      series.tooltip.background.fillOpacity = 0.5;
      series.fillOpacity = 0.2;

      chart.cursor = new am4charts.XYCursor();
      chart.cursor.xAxis = categoryAxis;

      const scrollbarX = new am4core.Scrollbar();
      scrollbarX.marginBottom = 20;
      chart.scrollbarX = scrollbarX;
      this.amChart = chart;

      categoryAxis.events.on('startendchanged', (ev) => this.valueAxisZoomed(ev));
    });
  }

  valueAxisZoomed(ev) {
    const axis = ev.target;
    const start = axis.getPositionLabel(axis.start);
    const end = axis.getPositionLabel(axis.end);
    if (start !== this.percentageChartZoomStartIndex || end !== this.percentageChartZoomEndIndex) {
      this.percentageChartZoomStartIndex = start;
      this.percentageChartZoomEndIndex = end;
      if ( this.subscription ) {
        this.subscription.unsubscribe();
      }
      const schoolInfoId = localStorage.getItem('schoolInfoId');
      this.subscription = this.http.get<any>(`${environment.apiUrl}/api/staff/school-info/${schoolInfoId}`)
        .subscribe(() => {
          this.updateGradePercentTableData(start, end);
        });
    }
  }

  getGradeChartData() {
    const graphGrades = ['A', 'B1', 'B2', 'C1', 'C2', 'D', 'E', 'F'];
    const data = [];
    graphGrades.forEach(gr => {
      data.push({
        grade: gr,
        'students': this.randomIntFromInterval(0, 30)
      })
    })
    return data;
  }

  showGradeChart() {
    this.disposeChart();
    setTimeout(() => {
      const chart = am4core.create('grade-chartdiv', am4charts.XYChart);

      chart.data = this.getGradeChartData();

      const categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
      categoryAxis.dataFields.category = 'grade';
      categoryAxis.renderer.grid.template.location = 0;
      categoryAxis.renderer.minGridDistance = 30;

      const valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
      valueAxis.title.text = 'No. of students';
      valueAxis.tooltip.disabled = true;

// Create series
      const series = chart.series.push(new am4charts.ColumnSeries());
      series.dataFields.valueY = 'students';
      series.dataFields.categoryX = 'grade';
      series.name = 'No. of students';
      series.columns.template.tooltipText = '{categoryX}: [bold]{valueY}[/]';
      series.columns.template.fillOpacity = .8;
      series.columns.template.strokeOpacity = 0;
      series.columns.template.fill = am4core.color('#cf0453');

      const columnTemplate = series.columns.template;
      columnTemplate.strokeWidth = 0;
      columnTemplate.strokeOpacity = 0;

      this.amChart = chart;

      series.columns.template.events.on('hit', (ev) => {
        const percents = this.gradeDiferentiate[ev.target.dataItem.dataContext['grade']].replace(' %', '');
        const start = +percents.split(' - ')[0];
        const end = +percents.split(' - ')[1];
        this.updateGradePercentTableData(start, end);
      });
    });
  }

  analyzeByChanged() {
    if (this.selectedAnalyzeType === 'GRADE') {
      this.showGradeChart();
    } else {
      this.showPercentageChart();
    }
  }

  getKeysFromObject(obj) {
    return Object.keys(obj);
  }

  updateGradePercentTableData(start, end) {
    const studentNames = [
      'Rajesh Rathod',
      'Srujan Thadagoppula',
      'Kurra Chirudeep',
      'Ragava K',
      'yashwanth seelam',
      'Shravan bharadwaja',
      'Sharghav reddy',
      'Harsha kommar',
      'Rama raju',
      'Sathwik sai',
      'Mohammad kaif',
      'Kishore Reddy',
      'Rama krishna',
      'Rajesh kumar',
      'Mohan Rao',
      'Avinash varma',
      'Dileep Kumar',
      'Gandhi',
      'Rahul B'
    ];
    const selectedIndexs = [];
    this.updatedStudentList = [];
    let min = 50;
    let max = 100;
    if (start !== 0 || end !== 100) {
      this.showTopAndBottom = false;
      min = Math.ceil(end);
      max = Math.floor(start);
      this.updateStudentsList(min, max, this.randomIntFromInterval(1, 5), studentNames, selectedIndexs);
    } else {
      this.showTopAndBottom = true;
      this.updateStudentsList(min, max, 5, studentNames, selectedIndexs);
      min = 5;
      max = 45;
      this.updateStudentsList(min, max, 10, studentNames, selectedIndexs);
    }
  }

  updateStudentsList(min, max, maxLengthCount, studentNames, selectedIndexs) {

    const randomSectionIndex = this.sectionsList.length > 0 ?
      this.randomIntFromInterval(0, this.sectionsList.length - 1) : 0;

    while (this.updatedStudentList.length < maxLengthCount) {
      const percentage1 = this.randomIntFromInterval(min, max);
      const percentage2 = this.randomIntFromInterval(min, max);
      const percentage3 = this.randomIntFromInterval(min, max);
      const percentage4 = this.randomIntFromInterval(min, max);
      const index = this.randomIntFromInterval(0, 18);
      if (!selectedIndexs.includes(index) && studentNames[index]) {
        selectedIndexs.push(index);
        this.updatedStudentList.push({
          name: studentNames[index],
          1: percentage1,
          2: percentage2,
          3: percentage3,
          4: percentage4,
          section: this.sectionsList[randomSectionIndex].section
        });
      }
    }
  }

  clearFilter() {
    this.metricSelected = 'EXAM';
    this.selectedSubjects = null;
    this.selectedSection = null;
    this.selectedExam = null;
    this.selectedPeriodicTest = null;
    this.selectedTest = null;
    this.selectedAssignment = null;
    this.selectedAnalyzeType = 'GRADE';
    this.disposeChart();
    setTimeout(() => {
      this.createAllSectionsBarChart();
    });
    this.updateGradePercentTableData(0, 100);
  }

  randomIntFromInterval(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  ngOnDestroy() {
    this.zone.runOutsideAngular(() => {
      this.disposeChart();
    });
  }
}
