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
  startDate;
  endDate;
  schoolInfoId;
  moment = moment;
  examsData = [];

  examDetails = {
    id: null,
  };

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
}
