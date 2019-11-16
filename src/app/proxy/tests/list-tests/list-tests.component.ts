import { Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AuthenticationService } from '../../../_service/auth.service';
import { Router } from '@angular/router';
import { StudentService } from '../../../_service/student.service';
import { StaffService } from '../../../_service/staff.service';
import { SyllabusService } from '../../../_service/syllabus.service';
import { forkJoin, Observable, Subscription } from 'rxjs';
import * as moment from 'moment';
import { GlobalService } from '../../../_service/global.service';
import { ToastrService } from 'ngx-toastr';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';
import { SettingsService } from '../../../_service/settings.service';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef, MatPaginator} from '@angular/material';
import { TestAssignmentMarksDialogComponent } from '../../test-assignment-marks-dialog/test-assignment-marks-dialog.component';

@Component({
  selector: 'app-list-tests',
  templateUrl: './list-tests.component.html',
  styleUrls: ['../tests.scss'],
})
export class ListTestsComponent  implements OnInit, OnDestroy {
  userContext;
  schoolInfoId;
  grade;
  standardId;
  testsData = [];
  courseList = [];
  selectedCourse;
  testsType = 'ALL';
  showAddEditTest = false;
  showMarks = false;
  staffId;
  studentsData = [];
  startDate;
  endDate;
  selectedTest = {};
  hasCourseTeacher = false;
  testCourseContents: any[];
  subscriptionList: Subscription[] = [];
  totalElements = 0;
  page = 0;
  size = 5;
  isTeachingStaff = false;
  /***Used only when isTeachingStaff is true***/
  courseTeachersList = [];
  @ViewChild('paginator') paginator: MatPaginator;

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private studentService: StudentService,
              private staffService: StaffService,
              private syllabusService: SyllabusService,
              private globalService: GlobalService,
              private confirmPopupService: ConfirmPopupService,
              private settingsService: SettingsService,
              private toastr: ToastrService,
              private dialog: MatDialog) {
  }

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.startDate = moment(new Date(this.userContext.currentSessionStartDate)).format('YYYY-MM-DD');
      this.endDate = moment(this.userContext.currentSessionEndDate).format('YYYY-MM-DD');
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      if (this.isTeachingStaff) {
        this.staffId = this.userContext.currentUser.staffDTO.id;
        this.staffService.getResponsibilitiesByStaffId(this.userContext.currentUser.staffDTO.id).subscribe((data) => {
          this.courseTeachersList = data;
        });
      }
      this.subscriptionList.push(this.confirmPopupService.confirmDelete.subscribe((test) => {
        this.removeTest(test);
      }));
    }
  }

  removeTest(test) {
    this.settingsService.deleteEvent(test.id).subscribe((data) => {
      if (this.showAddEditTest) {
        this.showAddEditTest = false;
      }
      this.paginator.firstPage();
      this.courseChanged();
    }, error => {
      console.log(error);
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  deleteTest(test) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: test,
      popUpHeader: 'Delete',
      completeMessage: `Are you Sure? Do you want to delete test: ${test.name}`});
  }

  changeClass($event) {
    this.grade = $event;
    this.standardId = null;
    this.setInitialValues();
    this.courseList = [];
    if (!this.isTeachingStaff) {
      this.syllabusService.getCoursesBySchoolInfoIdandGrade(this.grade).subscribe(courses => {
        this.courseList = courses;
      }, error => {
        console.log(error);
        this.toastr.error(error, 'Error', { closeButton: true });
      });
    }
  }

  sectionChanged($event) {
    this.standardId = $event;
    this.setInitialValues();
    if (this.isTeachingStaff) {
      this.courseList = [];
      for (const courseTeacher of this.courseTeachersList) {
        if (courseTeacher.standard.id === this.standardId) {
          this.courseList.push(courseTeacher.course);
        }
      }
    }
  }

  setInitialValues() {
    this.selectedCourse = null;
    this.totalElements = 0;
    this.page = 0;
  }

  courseChanged() {
    this.staffService.getTestsForStandardAndCourseInDateRangeAndPage(
      this.isTeachingStaff ? this.staffId : null, this.standardId, this.selectedCourse.id, this.startDate,
      this.endDate, this.page, this.size).subscribe((data) => {
      this.testsData = data.content;
      this.hasCourseTeacher = true;
      this.totalElements = data.totalElements;
    }, error => {
        this.testsData = [];
        this.hasCourseTeacher = false;
        this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  getDatesLabel(test) {
    const dt = test.scd.gsd;
    const date = moment(test.date).format('MMM Do, YYYY');
    if (dt) {
      const stTime = this.globalService.convertTimeValuetoTime(dt.start);
      const stTimeMediraian = this.globalService.addAMorPMtoTime(dt.start);
      const endTime = this.globalService.addDurationToTime(stTime, dt.duration);
      const endTimeMedirian = this.globalService.addAMorPMtoTime(endTime);
      return `${date} (${stTimeMediraian} - ${endTimeMedirian})`;
    }
    return `${date}`;
  }

  testsTypeChanged() {

  }

  editOrCreateTest(test?) {
    const dialogRef = this.dialog.open(ViewOrEditTestDialogComponent, {
      disableClose: true,
      width: '800px',
      data: {
        standardId: this.standardId,
        courseId: this.selectedCourse.id,
        eventId: test ? test.id : null,
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.courseChanged();
      }
    });
  }

  showSelectedTest(test) {
    const dt = test.scd.gsd;
    const stTime = this.globalService.convertTimeValuetoTime(dt.start);
    const stTimeMediraian = this.globalService.addAMorPMtoTime(dt.start);
    const endTime = this.globalService.addDurationToTime(stTime, dt.duration);
    const endTimeMedirian = this.globalService.addAMorPMtoTime(endTime);
    test.timeLabel = `${stTimeMediraian} - ${endTimeMedirian}`;
    this.testCourseContents = [];
    this.selectedTest = test;
    this.staffService.getCourseContentsByEvent(test.id).subscribe((data) => {
      this.showMarks = false;
      this.showAddEditTest = true;
      // @ts-ignore
      this.testCourseContents = data;
    });
  }

  pageChanged($e) {
    if ($e) {
      this.page = $e.pageIndex;
      this.courseChanged();
    }
  }

  cancelSaveMarks() {
    this.showAddEditTest = false;
    this.showMarks = false;
  }

  showStudents() {
    this.studentsData = [];
    this.showAddEditTest = false;
    this.showMarks = true;
    this.requestDataFromMultipleSources().subscribe(responseList => {
      this.studentsData = responseList[0];
    });
  }

  requestDataFromMultipleSources(): Observable<any[]> {
    const response1 = this.studentService.getStudentByStandardIdAndCourseId(this.standardId, this.selectedCourse.id);
    return forkJoin([response1]);
  }

  addMarks(test) {
    const eventId = test.id;
    const dialogRef = this.dialog.open(TestAssignmentMarksDialogComponent, {
      disableClose: true,
      width: '800px',
      data: {
        eventId,
        standardId: this.standardId,
        courseLabel: this.selectedCourse.displayName + '(' + this.selectedCourse.courseCode + ')',
        courseId: this.selectedCourse.id,
        fullMarks: test.fullMarks,
        testName: test.name,
        eventType: 'test',
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Marks Posted');
      }
    });
  }

  isTestDateAfterToday(test) {
    return new Date().getTime() < new Date(test.date).getTime();
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}

@Component({
  selector: 'view-or-edit-test-dialog',
  templateUrl: 'view-or-edit-test-dialog.html',
})
export class ViewOrEditTestDialogComponent implements OnInit {
  standardId;
  courseId;
  eventId;

  constructor(
    public dialogRef: MatDialogRef<ViewOrEditTestDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {}

  ngOnInit() {
    this.standardId = this.data.standardId;
    this.courseId = this.data.courseId;
    this.eventId = this.data.eventId;
  }

  onCancelClick($event): void {
    this.dialogRef.close($event);
  }
}

