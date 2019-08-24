import {Component, OnInit} from '@angular/core';
import * as moment from 'moment';
import {AuthenticationService} from '../../../_service/auth.service';
import {Router} from '@angular/router';
import {ExamService} from '../../../_service/exam.service';
import {ToastrService} from 'ngx-toastr';
import {GlobalService} from '../../../_service/global.service';

@Component({
  selector: 'app-exam-report-card-settings',
  templateUrl: './exam-report-card-settings.component.html',
  styleUrls: ['../report-card.scss']
})
export class ExamReportCardSettingsComponent implements OnInit {
  maxManualEntries = 3;
  defaultReportBody = [
    {
    'name': 'Exam',
    'shortForm': 'exam',
    'modelType': 'EXAM',
    'fieldType': 'MAIN',
    'marks': 80,
    'showGrades': 'true',
    'showMarks': 'true',
    'schoolInfoId': '1000'
  }, {
      'name': 'Internal Assessment',
      'shortForm': 'I.A',
      'modelType': 'EXAM',
      'fieldType': 'MANUAL_ENTRY',
      'marks': 10,
      'showGrades': 'true',
      'showMarks': 'true',
      'order': 1,
      'schoolInfoId': '1000'
    }, {
      'name': 'Subject Enrichment',
      'shortForm': 'S.E',
      'modelType': 'EXAM',
      'fieldType': 'MANUAL_ENTRY',
      'marks': 10,
      'showGrades': 'false',
      'showMarks': 'false',
      'order': 2,
      'schoolInfoId': '1000'
    }, {
      'name': 'Attendance',
      'modelType': 'EXAM',
      'fieldType': 'ATTENDANCE',
      'selected': 'true',
      'schoolInfoId': '1000'
    }, {
      'name': 'Remarks',
      'modelType': 'EXAM',
      'fieldType': 'REMARKS',
      'selected': 'false',
      'schoolInfoId': '1000'
    }, {
      'name': 'Remarks',
      'modelType': 'EXAM',
      'fieldType': 'FINAL_GRADE_ONLY',
      'selected': 'false',
      'schoolInfoId': '1000'
    }];
  userContext: any;
  startDate;
  endDate;
  schoolInfoId;
  moment = moment;
  examsData = [];
  totalManualEntries = 0;
  lastOrderNum = 1;
  examDetails = {
    id: null,
  };

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private toastr: ToastrService,
              private globalService: GlobalService,
              private examService: ExamService) {}

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.startDate = new Date(this.userContext.currentSessionStartDate);
      this.endDate = new Date();
      this.getExams();
    }
  }

  getExams() {
    const startDate = moment(this.startDate).format('YYYY-MM-DD');
    const endDate = moment(this.endDate).format('YYYY-MM-DD');

    this.examService.getAllExamsBySchoolInfo(this.schoolInfoId, startDate, endDate, ['PUBLISHED']).subscribe((data) => {
      this.examsData = data.content;
    }, error => {
      this.toastr.error(error, 'Error', {closeButton: true});
    });
  }

  updateShowGrades(data) {
    data.showGrades = !data.showGrades;
  }

  updateShowMarks(data) {
    data.showMarks = !data.showMarks;
  }

  onExamChange() {
    this.totalManualEntries = 0;
    this.lastOrderNum = 1;
    this.examDetails.reportBody = this.globalService.copyObj(this.defaultReportBody);
    if (this.examDetails.reportData) {
      this.examDetails.reportData.forEach((data) => {
        if (data.fieldType === 'MANUAL_ENTRIES') {
          this.totalManualEntries++;
          if (data.order > this.lastOrderNum) {
            this.lastOrderNum = data.order;
          }
        }
      });
    }
  }

  addNewEntry() {
    this.examDetails.reportBody.push({
      'name': '',
      'shortForm': '',
      'modelType': 'EXAM',
      'fieldType': 'MANUAL_ENTRY',
      'marks': null,
      'showGrades': 'false',
      'showMarks': 'false',
      'order': this.lastOrderNum,
      'schoolInfoId': this.schoolInfoId
    });
  }

}
