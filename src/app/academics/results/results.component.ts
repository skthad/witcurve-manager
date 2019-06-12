import { StudentService } from './../../_service/student.service';
import { StandardService } from 'src/app/_service/standard.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import * as moment from 'moment';
import { ExamService } from 'src/app/_service/exam.service';
import { MatTableDataSource, MatSort, MatDialog } from '@angular/material';
import { AuthenticationService } from '../../_service/auth.service';
import { Router } from '@angular/router';
import { GlobalService } from '../../_service/global.service';
import { ToastrService } from 'ngx-toastr';
import { ResultsDialog } from './results-dialog/results-dialog';

@Component({
  selector: 'app-results',
  templateUrl: './results.component.html',
  styleUrls: ['../exam/list-exam/list-exam.component.scss', './results.component.scss']
})
export class ResultsComponent implements OnInit {
  userContext: any;
  schoolInfoId;
  showcard;
  startDate;
  endDate;

  examsData = [];

  totalElements = 0;
  page = 0;
  size = 5;

  isTeachingStaff = false;
  staffGrades = [];
  /***Exam ids which staff has elligible to add/view marks***/
  staffExamIds = [];

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private examService: ExamService,
              private toastr: ToastrService,
              private globalService: GlobalService,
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
      this.getExams();
      if (this.isTeachingStaff) {
        const startDate= moment(this.startDate).format('YYYY-MM-DD');
        const endDate= moment(this.endDate).format('YYYY-MM-DD');
        this.examService.getExamIdsByStaffId(this.userContext.currentUser.staffDTO.id, startDate, endDate).subscribe((data) => {
          this.staffExamIds = data;
        })
      }
    }
  }

  getExams() {
    const startDate= moment(this.startDate).format('YYYY-MM-DD');
    const endDate= moment(this.endDate).format('YYYY-MM-DD');
    const schoolInfo = this.schoolInfoId;
    this.examService.getExamsBySchoolInfoAndStatuses(schoolInfo, startDate, endDate, this.page, this.size, ['PUBLISHED']).subscribe((data) => {
      this.totalElements = data.totalElements;
      this.examsData = data.content;
      this.showcard = true;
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

  viewOrAddMarks(exam) {
    const dialogRef = this.dialog.open(ResultsDialog, {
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
