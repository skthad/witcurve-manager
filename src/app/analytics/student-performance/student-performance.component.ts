import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import * as moment from 'moment';
import {AuthenticationService} from '../../_service/auth.service';
import {ExamService} from '../../_service/exam.service';
import {chartWithAverageLine} from './chart-data';
import {AnalyticsService} from '../../_service/analytics.service';
import {GlobalService} from '../../_service/global.service';

@Component({
  selector: 'app-student-performance',
  templateUrl: './student-performance.component.html',
  styleUrls: ['./student-performance.component.scss']
})
export class StudentPerformanceComponent implements OnInit {

  constructor(private authService: AuthenticationService,
              private globalService: GlobalService,
              private examService: ExamService,
              private analyticsService: AnalyticsService,
              private formBuilder: FormBuilder) { }


  hide = true;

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
    if (this.formGroup.value.selectedGrade) {
      const schoolInfo = {
        startDate: moment(this.startDate).format('YYYY-MM-DD'),
        endDate: moment(this.endDate).format('YYYY-MM-DD'),
        schoolInfo: this.schoolInfoId,
        grade: this.formGroup.value.selectedGrade
      };
      this.examService.getExamsBySchoolInfoAndGrade(schoolInfo).subscribe((data) => {
        this.examsData = data;
      });

    }
  }

  getExamCourseDetails() {
    this.examService.getExamCourseDetailsByGradeAndExamId(this.formGroup.value.selectedGrade, this.formGroup.value.selectedExam)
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
    return this.formGroup.value.selectedGrade && this.formGroup.value.selectedExam;
  }
}
