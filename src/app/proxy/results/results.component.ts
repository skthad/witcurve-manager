import { Component, OnInit } from '@angular/core';
import * as moment from 'moment';
import { ExamService } from 'src/app/_service/exam.service';
import { MatDialog } from '@angular/material';
import { AuthenticationService } from '../../_service/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ResultsDialogComponent } from './results-dialog/results-dialog.component';
import { StaffService } from '../../_service/staff.service';
import {PeriodicResultsDialogComponent} from '../../academics/periodic-tests/periodic-results-dialog/periodic-results-dialog.component';
import {GlobalService} from '../../_service/global.service';

@Component({
  selector: 'app-results',
  templateUrl: './results.component.html',
  styleUrls: ['../../academics/exam/list-exam/list-exam.component.scss'],
  styles: [`
      .results-container {
      width: 1000px;
      margin: auto;
      margin-top: 20px;
    }
    .test-card {
      padding: 10px 25px;
      margin-bottom: 10px;
    }
    .selected-date {
      border: 1px solid black;
      padding: 3px 5px;
      display: inline-block;
      border-radius: 25px;
      margin-right: 10px;
      margin-bottom: 7px;
      font-size: 12px;
    }
    .exam-card, .test-card {
      border-right: 20px solid;
    }
    .exam-mat-content {
      position: relative;
    }
    .exam-status-img {
      position: absolute;
      top: -7px;
      right: 20px;
    }
    .exam-status-img img {
      width: 130px;
    }
    .test-status-img img {
      width: 130px;
      height: 137px;
    }
    .conducted-border {
      border-color: #FCD76B;
    }
  `]
})
export class ResultsComponent implements OnInit {
  userContext: any;
  schoolInfoId;
  showcard;
  startDate;
  endDate;
  moment = moment;

  examsData = [];

  totalElements = 0;
  page = 0;
  size = 5;

  totalTestElements = 0;
  testPage = 0;
  testSize = 5;

  isTeachingStaff = false;
  staffGrades = [];
  /***Exam ids which staff has elligible to add/view marks***/
  staffExamIds = [];

  testsData = [];

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private examService: ExamService,
              private globalService: GlobalService,
              private staffService: StaffService,
              private toastr: ToastrService,
              public dialog: MatDialog) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      if (this.userContext.staffStandards) {
        for (const st of this.userContext.staffStandards) {
          if (!this.staffGrades.includes(st.grade)) {
            this.staffGrades.push(st.grade);
          }
        }
      }

      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.showcard = false;
      this.startDate = new Date(this.userContext.currentSessionStartDate);
      this.endDate = new Date();
      /***ngOninit call for getExams on load***/
      this.tabChanged({index: 0});
    }
  }

  getExams() {
    const startDate = moment(this.startDate).format('YYYY-MM-DD');
    const endDate = moment(this.endDate).format('YYYY-MM-DD');
    const schoolInfo = this.schoolInfoId;
    this.examService.getExamsBySchoolInfoAndStatuses(schoolInfo, startDate, endDate, this.page, this.size, ['PUBLISHED'])
      .subscribe((data) => {
      this.totalElements = data.totalElements;
      this.examsData = data.content;
      this.showcard = true;
    }, error => {
      this.toastr.error(error, 'Error', {closeButton: true});
    });
  }

  getPeriodicTests() {
    const startDate = moment(this.startDate).format('YYYY-MM-DD');
    const endDate = moment(this.endDate).format('YYYY-MM-DD');
    this.staffService.getPeriodicTests(this.schoolInfoId, startDate, endDate, this.testPage, this.testSize).subscribe((data) => {
      this.testsData = data['content'];
      this.totalTestElements = data['totalElements'];
    }, error => {
      this.testsData = [];
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  pageChanged($e) {
    if ($e) {
      this.page = $e.pageIndex;
      this.getExams();
    }
  }

  testPageChanged($e) {
    if ($e) {
      this.testPage = $e.pageIndex;
      this.getPeriodicTests();
    }
  }

  isExamDateAfterToday(exam) {
    return new Date().getTime() < new Date(exam.startDate).getTime();
  }

  viewOrAddMarksForExams(exam) {
    const dialogRef = this.dialog.open(ResultsDialogComponent, {
      disableClose: true,
      width: '800px',
      data: {
        exam,
        isTeachingStaff: this.isTeachingStaff,
        staffGrades: this.staffGrades,
        standardCourseMap: this.userContext.standardCourseMap,
        staffStandards: this.userContext.staffStandards
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Marks Posted');
      }
    });
  }

  viewOrAddMarksForTests(test) {
    const dialogRef = this.dialog.open(PeriodicResultsDialogComponent, {
      disableClose: true,
      width: '800px',
      data: {
        test,
        isTeachingStaff: this.isTeachingStaff,
        staffGrades: this.staffGrades,
        standardCourseMap: this.userContext.standardCourseMap,
        staffStandards: this.userContext.staffStandards
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Marks Posted');
      }
    });
  }

  tabChanged(ev) {
    if (ev.index === 0) {
      this.getExams();
      if (this.isTeachingStaff) {
        const startDate = moment(this.startDate).format('YYYY-MM-DD');
        const endDate = moment(this.endDate).format('YYYY-MM-DD');
        this.examService.getExamIdsByStaffId(this.userContext.currentUser.staffDTO.id, startDate, endDate).subscribe((data) => {
          this.staffExamIds = data;
        });
      }
    } else {
      this.getPeriodicTests();
    }
  }

  hasClasses(test) {
    if (!this.isTeachingStaff) {
      return true;
    } else {
      return this.globalService.haveCommonElements(this.staffGrades, test.grades);
    }
  }

  buttonHideBasedOnteacher(exam) {
    if (!this.isTeachingStaff) {
      return false;
    }
    return !this.staffExamIds.includes(exam.id);
  }

  formatDate(date) {
    if (date) {
      return moment(date).format('MMM Do, YYYY');
    }
    return '';
  }
}
