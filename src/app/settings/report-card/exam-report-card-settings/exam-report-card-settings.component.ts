import {Component, OnInit} from '@angular/core';
import * as moment from 'moment';
import {AuthenticationService} from '../../../_service/auth.service';
import {Router} from '@angular/router';
import {ExamService} from '../../../_service/exam.service';
import {ToastrService} from 'ngx-toastr';
import {GlobalService} from '../../../_service/global.service';
import {ExamSyllabusDialogComponent} from '../../../academics/exam/list-exam/exam-syllabus/exam-syllabus-dialog.component';
import {ExamReportCardSettingsDialogComponent} from './exam-report-card-settings-dialog.component';
import {MatDialog} from '@angular/material';
import {SettingsPreviewReportCardDialogComponent} from '../settings-preview-report-card-dialog/settings-preview-report-card-dialog.component';

@Component({
  selector: 'app-exam-report-card-settings',
  templateUrl: './exam-report-card-settings.component.html',
  styleUrls: ['../report-card.scss']
})
export class ExamReportCardSettingsComponent implements OnInit {

  userContext: any;
  startDate;
  endDate;
  schoolInfoId;
  moment = moment;
  examsData = [];

  totalElements = 0;
  page = 0;
  size = 5;

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private toastr: ToastrService,
              public dialog: MatDialog,
              private globalService: GlobalService,
              private examService: ExamService) {}

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.startDate = new Date(this.userContext.currentSessionStartDate);
      this.endDate = new Date(this.userContext.currentSessionEndDate);
      this.getExams();
    }
  }

  getExams() {
    const startDate = moment(this.startDate).format('YYYY-MM-DD');
    const endDate = moment(this.endDate).format('YYYY-MM-DD');

    this.examService.getExamsBySchoolInfo(this.schoolInfoId, startDate, endDate, this.page, this.size, ['PUBLISHED']).subscribe((data) => {
      this.examsData = data.content;
      this.totalElements = data.totalElements;
    }, error => {
      this.toastr.error(error, 'Error', {closeButton: true});
    });
  }

  pageChanged($e) {
    if ($e) {
      this.page = $e.pageIndex;
      this.getExams();
    }
  }

  isExamDateAfterToday(exam) {
    return new Date().getTime() < new Date(exam.startDate).getTime();
  }

  formatDate(date) {
    if (date) {
      return moment(date).format('MMM Do, YYYY');
    }
    return '';
  }

  showPreview(exam) {
    this.dialog.open(SettingsPreviewReportCardDialogComponent, {
      disableClose: true,
      width: '1000px',
      data: {
        examOrTest: exam,
        isExam: true,
        userContext: this.userContext,
      }
    });
  }

  editReportCard(exam, isView = false) {
    const dialogRef = this.dialog.open(ExamReportCardSettingsDialogComponent, {
      disableClose: true,
      width: '1000px',
      data: {
        exam,
        isView,
        schoolInfoId: this.schoolInfoId,
        userContext: this.userContext,
      }
    });
  }

}
