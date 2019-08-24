import {Component, OnInit} from '@angular/core';
import * as moment from 'moment';
import {AuthenticationService} from '../../../_service/auth.service';
import {Router} from '@angular/router';
import {ExamService} from '../../../_service/exam.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-exam-report-card-settings',
  templateUrl: './exam-report-card-settings.component.html',
  styleUrls: ['../report-card.scss']
})
export class ExamReportCardSettingsComponent implements OnInit {
  userContext: any;
  schoolInfoId;
  moment = moment;

  reportBody = [{
    'name': 'Exam',
    'shortForm': 'exam',
    'modelType': 'EXAM',
    'fieldType': 'MAIN',
    'marks': 80,
    'showGradesOnly': 'true',
    'schoolInfoId': '1000'
  }, {
      'name': 'Inernal Assessment',
      'shortForm': 'I.A',
      'modelType': 'EXAM',
      'fieldType': 'MANUAL_ENTRY',
      'marks': 10,
      'showGradesOnly': 'true',
      'order': 1,
      'schoolInfoId': '1000'
    }, {
      'name': 'Subject Enrichment',
      'shortForm': 'S.E',
      'modelType': 'EXAM',
      'fieldType': 'MANUAL_ENTRY',
      'marks': 10,
      'showGradesOnly': 'false',
      'order': 2,
      'schoolInfoId': '1000'
    }, {
      'name': 'Attendace',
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
  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private toastr: ToastrService,
              private examService: ExamService) {}

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');

    }
  }

  updateShowGradesOnly(data) {
    data.showGradesOnly = !data.showGradesOnly;
  }

}
