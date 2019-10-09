import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {Subscription} from 'rxjs';
import {MatDialog, MatPaginator} from '@angular/material';
import {Router} from '@angular/router';
import {ExamService} from '../../../_service/exam.service';
import {StandardService} from '../../../_service/standard.service';
import {GlobalService} from '../../../_service/global.service';
import {ToastrService} from 'ngx-toastr';
import {AuthenticationService} from '../../../_service/auth.service';
import {AuthoritiesService} from '../../../_service/authorities.service';
import {ConfirmPopupService} from '../../../shared/confirm-popup/confirm-popup.service';
import * as moment from 'moment';
import {ResultsDialogComponent} from '../../../proxy/results/results-dialog/results-dialog.component';
import {ExamSyllabusDialogComponent} from '../../exam/list-exam/exam-syllabus/exam-syllabus-dialog.component';
import {ReportPreviewDownloadComponent} from '../report-preview-download/report-preview-download.component';
@Component({
  selector: 'app-exam-list',
  templateUrl: './exam-list.component.html',
  styleUrls: ['./exam-list.component.scss']
})
export class ExamListComponent implements OnInit, OnDestroy {
  firstFormGroup: FormGroup;
  startDate: any;
  endDate: any;
  showcard: boolean;
  userContext: any;
  schoolInfoId: any;
  subscriptionList: Subscription[] = [];
  totalElements = 0;
  page = 0;
  size = 5;
  isTeachingStaff = false;
  staffGrades = [];
  staffClassTeacherGrades;
  @ViewChild('paginator') paginator: MatPaginator;

  constructor(private router: Router,
              public dialog: MatDialog,
              private examService: ExamService,
              private _formBuilder: FormBuilder,
              private standardService: StandardService,
              private globalService: GlobalService,
              private toastr: ToastrService,
              private authenticationService: AuthenticationService,
              private authoritiesService: AuthoritiesService) {
  }

  examsData: Array<any> = [{}];
  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      this.staffGrades = [];
      if (this.userContext.staffStandards) {
        for (const st of this.userContext.staffStandards) {
          if (!this.staffGrades.includes(st.grade)) {
            this.staffGrades.push(st.grade);
          }
        }
      }
      this.staffClassTeacherGrades = this.authoritiesService.gradesWhereClassTeacher();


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

  getExams() {
    const startDate = moment(this.startDate).format('YYYY-MM-DD');
    const endDate = moment(new Date()).format('YYYY-MM-DD');
    const schoolInfo = this.schoolInfoId;
    let request = null;

    if (this.userContext.currentUser.type !== 'TEACHING_STAFF') {
      request = this.examService.getExamsBySchoolInfo(schoolInfo, startDate, endDate, this.page, this.size, ['PUBLISHED']);
    } else {
      request = this.examService.getExamIdsByStaffId(this.userContext.currentUser.staffDTO.id,
        startDate, endDate, this.page, this.size, ['PUBLISHED']);
    }
    this.subscriptionList.push(
      request.subscribe((data) => {
        this.totalElements = data.totalElements;
        this.examsData = data.content;
        this.showcard = true;
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  pageChanged($e) {
    if ($e) {
      this.page = $e.pageIndex;
      this.getExams();
    }
  }

  formatDate(date) {
    if (date) {
      return moment(date).format('MMM Do, YYYY');
    }
    return '';
  }

  editSettings(exam) {
    this.router.navigate(['/academics/report_card/settings'], {queryParams : {examId: exam.id}});
  }

  previewDownload(exam) {
    this.router.navigate(['/academics/report_card/preview_download'], {queryParams : {examId: exam.id}});
  }

  previewDisabled(exam) {
    let result = false;
    if (!exam.reportCardGrades || exam.reportCardGrades.length === 0) {
      result = true;
    } else if (this.isTeachingStaff) {
        result = !exam.reportCardGrades.some(r => this.staffClassTeacherGrades.has(r));
    }
    return result;
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
