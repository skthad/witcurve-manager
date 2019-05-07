import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'src/app/_service/auth.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ExamService } from '../../_service/exam.service';
import * as moment from 'moment';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StandardService } from './../../_service/standard.service';
import { StatusDialogComponent } from './status-dialog/status-dialog.component';
import { MessageService } from '../../_service/message.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { GlobalService } from '../../_service/global.service';

@Component({
  selector: 'app-exam',
  templateUrl: './exam.component.html',
  styles: [`
    .exam-container {
      max-width: 800px;
      margin: auto;
    }
  `]
})
export class ExamComponent implements OnInit {
  firstFormGroup: FormGroup;
  baseClassList = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VII', 'IX', 'X', 'XI', 'XII', 'LKG', 'UKG'];
  schoolClassList: any[] = [];
  startDate: any;
  endDate: any;
  showcard: boolean;
  userContext: any;
  schoolInfoId: any;
  examStatuses = ['DRAFT', 'PUBLISHED', 'CLOSED'];

  constructor(private router: Router,
              public dialog: MatDialog,
              private examService: ExamService,
              private _formBuilder: FormBuilder,
              private standardService: StandardService,
              private globalService: GlobalService,
              private authenticationService: AuthenticationService) {
  }

  examsData: Array<any> = [{}];
  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.getStandardList();
      this.showcard = false;
      this.startDate = new Date(this.userContext.currentSessionStartDate);
      this.endDate = new Date(this.userContext.currentSessionEndDate);
    }
    this.firstFormGroup = this._formBuilder.group({
      examName: ['', Validators.required],
      // startDate: [this.startDate, Validators.required],
      // endDate: [this.endDate, Validators.required],
      selectedGrade: ['', Validators.required]
    });
  }

  goToExamCreation() {
    this.router.navigate(['/academics/exams'], {queryParams : {edit: false}});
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
      const unique = x(this.schoolClassList);
      this.schoolClassList = unique;
    });
  }

  getExams() {
    if (this.firstFormGroup.value.selectedGrade) {
      const schoolInfo = {
        startDate: moment(this.startDate).format('YYYY-MM-DD'),
        endDate: moment(this.endDate).format('YYYY-MM-DD'),
        schoolInfo: this.schoolInfoId,
        grade: this.firstFormGroup.value.selectedGrade
      };
      this.examService.getExamsBySchoolInfoAndGrade(schoolInfo).subscribe((data) => {
        this.examsData = data;
        this.showcard = true;
      });

    }
  }

  goToExam(grade, examId) {
    this.router.navigate(['/academics/marks'], {queryParams: {examId: examId, grade: grade}});
  }
  onChange(event): void {
    this.examsData = null;
    this.showcard = false;
  }

  deleteExam(examId) {
    this.examService.deleteExamById(examId).subscribe(
      res => {
        this.getExams();
      }
    );
  }

  changeStatus(examId , status, name) {
    const dialogRef = this.dialog.open(StatusDialogComponent, {
      width: '350px',
      data: {examId: examId, status: status , examName: name}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result !== status) {
        this.updateExamStatus(examId, result);
      }
    });
  }

  updateExamStatus(examId: any, status: any) {
    this.examService.updateExamStatus(examId, status).subscribe(res => {
      this.getExams();
    });
  }

  editExam(grade, examId) {
    this.router.navigate(['/academics/exams'], {queryParams : {edit: true, grade: grade, examId: examId}});
  }
}
