import {Component, OnInit} from '@angular/core';
import {AuthenticationService} from '../../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import * as moment from 'moment';
import {StaffService} from '../../../_service/staff.service';
import {GlobalService} from '../../../_service/global.service';
import {MatDialog} from '@angular/material';
import {PeriodicTestReportCardSettingsDialogComponent} from './periodic-test-report-card-settings-dialog.component';
import {SettingsPreviewReportCardDialogComponent} from '../settings-preview-report-card-dialog/settings-preview-report-card-dialog.component';

@Component({
  selector: 'app-periodic-test-report-card-settings',
  templateUrl: './periodic-test-report-card-settings.component.html',
  styleUrls: ['../report-card.scss']
})
export class PeriodicTestReportCardSettingsComponent implements OnInit {
  userContext: any;
  startDate;
  endDate;
  schoolInfoId;
  moment = moment;

  periodicTestsData = [];

  periodicTestDetails = {
    bindingId: null,
  };

  totalTestElements = 0;
  testPage = 0;
  testSize = 5;

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private staffService: StaffService,
              private globalService: GlobalService,
              public dialog: MatDialog,
              private toastr: ToastrService) {}

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.startDate = moment(new Date(this.userContext.currentSessionStartDate)).format('YYYY-MM-DD');
      this.endDate = moment(this.userContext.currentSessionEndDate).format('YYYY-MM-DD');
      this.getPeriodicTests();
    }
  }

  getPeriodicTests() {
    const startDate = moment(this.startDate).format('YYYY-MM-DD');
    const endDate = moment(this.endDate).format('YYYY-MM-DD');
    this.staffService.getPeriodicTests(this.schoolInfoId, startDate, endDate, this.testPage, this.testSize).subscribe((data) => {
      this.periodicTestsData = data['content'];
      this.totalTestElements = data['totalElements'];
    }, error => {
      this.periodicTestsData = [];
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  testPageChanged($e) {
    if ($e) {
      this.testPage = $e.pageIndex;
      this.getPeriodicTests();
    }
  }

  showPreview(test) {
    this.dialog.open(SettingsPreviewReportCardDialogComponent, {
      disableClose: true,
      width: '210mm;',
      id: 'settingsPreviewDialog',
      data: {
        examOrTest: test,
        isExam: false,
        userContext: this.userContext,
      }
    });
  }

  editReportCardSettings(test, isView = false) {
    this.dialog.open(PeriodicTestReportCardSettingsDialogComponent, {
      disableClose: true,
      width: '1000px',
      data: {
        test,
        isView,
        schoolInfoId: this.schoolInfoId,
      }
    });
  }

  isTestFirstDateAfterToday(test) {
    return new Date().getTime() < new Date(test.dateList[0]).getTime();
  }

  isTestLastDateAfterToday(test) {
    return new Date().getTime() < new Date(test.dateList[test.dateList.length - 1]).getTime();
  }
}
