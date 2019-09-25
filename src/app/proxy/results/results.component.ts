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
import {AuthoritiesService} from '../../_service/authorities.service';
import {RemarksDialogComponent} from './remarks-dialog/remarks-dialog.component';
import {ExamReportResultsDialogComponent} from './exam-report-results-dialog/exam-report-results-dialog.component';
import {AttributesDialogComponent} from './attributes-dialog/attributes-dialog.component';

@Component({
  selector: 'app-results',
  templateUrl: './results.component.html',
  styleUrls: ['../../academics/exam/list-exam/list-exam.component.scss', './results.scss'],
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

  testsData = [];

  /***this will be not null only when the user is class teacher*/
  classTeacherStandard = null;

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private examService: ExamService,
              private globalService: GlobalService,
              private staffService: StaffService,
              private toastr: ToastrService,
              private authoritiesService: AuthoritiesService,
              public dialog: MatDialog) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      if (this.isTeachingStaff) {
        if (this.userContext.staffStandards) {
          for (const st of this.userContext.staffStandards) {
            if (!this.staffGrades.includes(st.grade)) {
              this.staffGrades.push(st.grade);
            }
          }
        }
        this.classTeacherStandard = this.authoritiesService.getClassTeacherStandard(this.userContext.currentUser.staffDTO.id);
        console.log(this.classTeacherStandard);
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
    let request = null;

    if (this.userContext.currentUser.type !== 'TEACHING_STAFF') {
      request = this.examService
        .getExamsBySchoolInfo(schoolInfo, startDate, endDate, this.page, this.size, ['PUBLISHED', 'RESULTS_DECLARED']);
    } else {
      request = this.examService.getExamIdsByStaffId(this.userContext.currentUser.staffDTO.id,
        startDate, endDate, this.page, this.size, ['PUBLISHED', 'RESULTS_DECLARED']);
    }
    request.subscribe((data) => {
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
    const dialogRef = this.dialog.open(ExamReportResultsDialogComponent, {
      disableClose: true,
      width: '100%',
      maxWidth: '100%',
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

  viewOrAddRemarks(testOrExam, remarkType) {
    const dialogRef = this.dialog.open(RemarksDialogComponent, {
      disableClose: true,
      width: '800px',
      data: {
        testOrExam,
        isTeachingStaff: this.isTeachingStaff,
        classTeacherStandard: this.classTeacherStandard,
        remarkType,
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Marks Posted');
      }
    });
  }

  viewOrAddAttributes(testOrExam, remarkType) {
    const dialogRef = this.dialog.open(AttributesDialogComponent, {
      disableClose: true,
      width: '100%',
      maxWidth: '100%',
      data: {
        testOrExam,
        isTeachingStaff: this.isTeachingStaff,
        classTeacherStandard: this.classTeacherStandard,
        remarkType,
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
    } else {
      this.getPeriodicTests();
    }
  }

  viewRemarksBtn(testOrExam, isExam = false) {
    // @todo use classTeacher check
    return !this.isTeachingStaff ? true :
      this.classTeacherStandard &&
      (isExam ? this.globalService.haveCommonElements([this.classTeacherStandard.grade], testOrExam.remarksGrades) :
        this.globalService.haveCommonElements([this.classTeacherStandard.grade], testOrExam.grades));
  }

  viewAttributesBtn(testOrExam, isExam = false) {
    // @todo use classTeacher check
    return !this.isTeachingStaff ? true :
      this.classTeacherStandard &&
      (isExam ? this.globalService.haveCommonElements([this.classTeacherStandard.grade], testOrExam.attributesGrades) :
        this.globalService.haveCommonElements([this.classTeacherStandard.grade], testOrExam.grades));
  }

  hasClasses(test) {
    return !this.isTeachingStaff ? true : this.globalService.haveCommonElements(this.staffGrades, test.grades);
  }

  buttonHideBasedOnteacher(exam) {
    if (!this.isTeachingStaff) {
      return false;
    }
    return false;
  }

  formatDate(date) {
    if (date) {
      return moment(date).format('MMM Do, YYYY');
    }
    return '';
  }
}
