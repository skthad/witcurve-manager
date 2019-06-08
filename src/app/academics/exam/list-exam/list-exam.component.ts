import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'src/app/_service/auth.service';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import * as moment from 'moment';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ExamService } from 'src/app/_service/exam.service';
import { StandardService } from 'src/app/_service/standard.service';
import { GlobalService } from 'src/app/_service/global.service';
import { Subscription } from 'rxjs';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';
import { ToastrService } from 'ngx-toastr';
import { MatPaginator, MatSort, MatTableDataSource } from '@angular/material';

@Component({
  selector: 'app-list-exam',
  templateUrl: './list-exam.component.html',
  styleUrls: ['./list-exam.component.scss']
})
export class ListExamComponent implements OnInit, OnDestroy {
  firstFormGroup: FormGroup;
  baseClassList = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VII', 'IX', 'X', 'XI', 'XII', 'LKG', 'UKG'];
  schoolClassList: any[] = [];
  startDate: any;
  endDate: any;
  showcard: boolean;
  userContext: any;
  schoolInfoId: any;
  examStatuses = ['DRAFT', 'PUBLISHED', 'CLOSED'];
  subscriptionList: Subscription[] = [];
  totalElements = 0;
  page = 1;
  size = 5;
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  constructor(private router: Router,
              public dialog: MatDialog,
              private examService: ExamService,
              private _formBuilder: FormBuilder,
              private standardService: StandardService,
              private globalService: GlobalService,
              private toastr: ToastrService,
              private authenticationService: AuthenticationService,
              private confirmPopupService: ConfirmPopupService) {
  }

  examsData: Array<any> = [{}];
  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.subscriptionList.push(
        this.confirmPopupService.confirmDelete.subscribe((data) => {
          if (data.isPublishExam) {
            this.confirmPublishExam(data.id)
          } else {
            this.deleteExam(data.id);
          }
        }),
      );
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.showcard = false;
      this.startDate = new Date(this.userContext.currentSessionStartDate);
      this.endDate = new Date(this.userContext.currentSessionEndDate);
      this.getExams();
    }
    this.firstFormGroup = this._formBuilder.group({
      examName: ['', Validators.required],
      selectedGrade: ['', Validators.required]
    });
  }

  showDeleteExamPopup(id, name) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: {id: id, popupType: "deleteExam"}, deleteMessage: `exam: ${name}`,
      popUpHeader: 'Are you sure?'});
  }

  goToExamCreation() {
    this.router.navigate(['/academics/exam/create'], {queryParams : {edit: false}});
  }

  getExams() {
    const startDate= moment(this.startDate).format('YYYY-MM-DD');
    const endDate= moment(this.endDate).format('YYYY-MM-DD');
    const schoolInfo = this.schoolInfoId;
    this.examService.getExamsBySchoolInfo(schoolInfo, startDate, endDate, this.page - 1, this.size).subscribe((data) => {
      this.totalElements = data.totalElements;
      this.examsData = data.content;
      this.showcard = true;
      this.dataSource = new MatTableDataSource(data.content);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    }, error => {
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  pageChanged() {
    this.getExams();
  }

  goToMarks(grade, examId) {
    this.router.navigate(['/academics/exam/marks'], {queryParams: {examId: examId, grade: grade}});
  }

  onChange(event): void {
    this.examsData = null;
    this.showcard = false;
  }

  deleteExam(examId) {
    this.examService.deleteExamById(examId).subscribe(
      res => {
        this.page = 1;
        this.getExams();
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      }
    );
  }

  publishExam(id, name) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit(
      {data: {id: id, isPublishExam: true},
        completeMessage: `Do you want to publish exam: ${name}`,
        popUpHeader: 'Publish Exam'});
  }

  confirmPublishExam(id) {
    this.examService.updateExamStatus(id, 'PUBLISHED').subscribe(res => {
      this.page = 1;
      this.getExams();
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  formatDate(date) {
    if (date) {
      return moment(date).format('MMM Do, YYYY');
    }
    return '';
  }

  isExamDateAfterToday(exam) {
    return new Date().getTime() < new Date(exam.startDate).getTime();
  }

  showPublishButton(exam) {
    return exam.status === 'DRAFT' && this.isExamDateAfterToday(exam);
  }

  editExam(grade, examId) {
    this.router.navigate(['/academics/exam/create'], {queryParams : {edit: true, examId: examId}});
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
