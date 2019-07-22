import { Component, OnDestroy, OnInit } from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../../_service/auth.service';
import { AuthoritiesService } from '../../../_service/authorities.service';
import { StaffService } from '../../../_service/staff.service';
import { ToastrService } from 'ngx-toastr';
import * as moment from 'moment';
import { Subscription } from 'rxjs';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';
import { PeriodicResultsDialogComponent } from '../periodic-results-dialog/periodic-results-dialog.component';
import { MatDialog } from '@angular/material';
import {PeriodicTestSyllabusDialogComponent} from './periodic-test-syllabus/periodic-test-syllabus-dialog.component';
import {GlobalService} from '../../../_service/global.service';

@Component({
  selector: 'app-list-periodic-tests',
  templateUrl: './list-periodic-tests.component.html',
  styleUrls: ['../periodic-tests.scss'],
})
export class ListPeriodicTestsComponent implements OnInit, OnDestroy {
  userContext: any;
  isTeachingStaff = false;
  schoolInfoId;
  startDate;
  endDate;
  moment = moment;

  totalElements = 0;
  page = 0;
  size = 5;

  staffGrades = [];

  testsData = [];
  subscriptionList: Subscription[] = [];

  constructor(
    private router: Router,
    public dialog: MatDialog,
    private authoritiesService: AuthoritiesService,
    private staffService: StaffService,
    private globalService: GlobalService,
    private toastr: ToastrService,
    private authenticationService: AuthenticationService,
    private confirmPopupService: ConfirmPopupService) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.subscriptionList.push(
        this.confirmPopupService.confirmDelete.subscribe((data) => {
          this.deleteTest(data.id);
        }),
      );
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      this.staffGrades = [];
      if (this.userContext.staffStandards) {
        for (const st of this.userContext.staffStandards) {
          if (!this.staffGrades.includes(st.grade)) {
            this.staffGrades.push(st.grade);
          }
        }
      }
      this.startDate = moment(new Date(this.userContext.currentSessionStartDate)).format('YYYY-MM-DD');
      this.endDate = moment(this.userContext.currentSessionEndDate).format('YYYY-MM-DD');
      this.getPeriodicTests();
    }
  }

  goToTestCreation() {
    this.router.navigate(['/academics/periodic-tests/create'], {queryParams : {edit: false}});
  }

  pageChanged($e) {
    if ($e) {
      this.page = $e.pageIndex;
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

  getPeriodicTests() {
    this.staffService.getPeriodicTests(this.schoolInfoId, this.startDate, this.endDate, this.page, this.size).subscribe((data) => {
      this.testsData = data['content'];
      this.totalElements = data['totalElements'];
    }, error => {
      this.testsData = [];
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  isTestFirstDateAfterToday(test) {
    return new Date().getTime() < new Date(test.dateList[0]).getTime();
  }

  isTestLastDateAfterToday(test) {
    return new Date().getTime() < new Date(test.dateList[test.dateList.length - 1]).getTime();
  }

  editTest(test) {
    this.router.navigate(['/academics/periodic-tests/create'], {queryParams : {bindingId: test.bindingId}});

  }

  viewOrAddMarks(test) {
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

  viewOrAddSyllabus(test) {
    const dialogRef = this.dialog.open(PeriodicTestSyllabusDialogComponent, {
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
        console.log('Syllabus Posted');
      }
    });
  }

  showDeleteTestPopup(test) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: {id: test.bindingId, popupType: 'deletePeriodicTest'},
      deleteMessage: `periodic test: ${test.name}`,
      popUpHeader: 'Are you sure?'});
  }

  deleteTest(bindingId) {
    this.staffService.deletePeriodicEventsByBindinigId(bindingId).subscribe(
      res => {
        this.page = 0;
        this.getPeriodicTests();
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      }
    );
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }

}
