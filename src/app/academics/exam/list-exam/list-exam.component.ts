import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'src/app/_service/auth.service';
import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import { Router } from '@angular/router';
import * as moment from 'moment';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ExamService } from 'src/app/_service/exam.service';
import { StandardService } from 'src/app/_service/standard.service';
import { GlobalService } from 'src/app/_service/global.service';
import { Subscription } from 'rxjs';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';
import { ToastrService } from 'ngx-toastr';
import { ExamSyllabusDialogComponent } from './exam-syllabus/exam-syllabus-dialog.component';
import {ResultsDialogComponent} from '../../../proxy/results/results-dialog/results-dialog.component';
import {MatPaginator} from '@angular/material';

@Component({
  selector: 'app-list-exam',
  templateUrl: './list-exam.component.html',
  styleUrls: ['./list-exam.component.scss']
})
export class ListExamComponent implements OnInit, OnDestroy {
  firstFormGroup: FormGroup;
  baseClassList = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'LKG', 'UKG', 'NURSERY'];
  schoolClassList: any[] = [];
  startDate: any;
  endDate: any;
  showcard: boolean;
  userContext: any;
  schoolInfoId: any;
  examStatuses = ['DRAFT', 'PUBLISHED', 'CLOSED'];
  subscriptionList: Subscription[] = [];
  totalElements = 0;
  page = 0;
  size = 5;
  isTeachingStaff = false;
  staffGrades = [];
  /***Exam ids which staff has elligible to add/view marks***/
  staffExamIds = [];
  @ViewChild('paginator') paginator: MatPaginator;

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
            this.confirmPublishExam(data.id);
          } else if (data.isDelete) {
            this.deleteExam(data.id);
          }
        }),
      );
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      this.staffGrades = [];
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
      this.endDate = new Date(this.userContext.currentSessionEndDate);
      if (this.isTeachingStaff) {
        const startDate = moment(this.startDate).format('YYYY-MM-DD');
        const endDate = moment(this.endDate).format('YYYY-MM-DD');
        this.examService.getExamIdsByStaffId(this.userContext.currentUser.staffDTO.id, startDate, endDate).subscribe((data) => {
          this.staffExamIds = data;
        });
      }
      this.getExams();
    }
    this.firstFormGroup = this._formBuilder.group({
      examName: ['', Validators.required],
      selectedGrade: ['', Validators.required]
    });
  }

  showDeleteExamPopup(id, name) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: {id: id, isDelete: true, popupType: 'deleteExam'}, deleteMessage: `exam: ${name}`,
      popUpHeader: 'Are you sure?'});
  }

  goToExamCreation() {
    this.router.navigate(['/academics/exam/create'], {queryParams : {edit: false}});
  }

  getExams() {
    const startDate = moment(this.startDate).format('YYYY-MM-DD');
    const endDate = moment(this.endDate).format('YYYY-MM-DD');
    const schoolInfo = this.schoolInfoId;
    let request = null;

    if (this.userContext.currentUser.type !== 'TEACHING_STAFF') {
      request = this.examService.getExamsBySchoolInfo(schoolInfo, startDate, endDate, this.page, this.size);
    } else {
      request = this.examService.getExamsBySchoolInfoAndStatuses(schoolInfo, startDate, endDate, this.page, this.size, ['PUBLISHED']);
    }
    request.subscribe((data) => {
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

  viewOrAddMarks(exam) {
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

  goToFirstPage() {
    if (this.page === 0) {
      this.getExams();
    } else {
      this.paginator.firstPage();
    }
  }

  deleteExam(examId) {
    this.examService.deleteExamById(examId).subscribe(
      res => {
        this.goToFirstPage();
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

  editExam(grade, examId, isView = false) {
    this.router.navigate(['/academics/exam/create'], {queryParams : {edit: true, examId: examId, isView}});
  }

  addOrViewSyllabus(exam, isView = false) {
    const dialogRef = this.dialog.open(ExamSyllabusDialogComponent, {
      disableClose: true,
      width: '800px',
      data: {
        exam,
        isView,
        isTeachingStaff: this.isTeachingStaff,
        staffGrades: this.staffGrades,
        standardCourseMap: this.userContext.standardCourseMap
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

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
