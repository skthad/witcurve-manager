import {Component, OnInit} from '@angular/core';
import {AuthenticationService} from '../../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import * as moment from 'moment';
import {StaffService} from '../../../_service/staff.service';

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
  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private staffService: StaffService,
              private toastr: ToastrService) {}

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.startDate = new Date(this.userContext.currentSessionStartDate);
      this.endDate = new Date();
      this.getPeriodicTests();
    }
  }

  getPeriodicTests() {
    const startDate = moment(this.startDate).format('YYYY-MM-DD');
    const endDate = moment(this.endDate).format('YYYY-MM-DD');
    this.staffService.getAllPeriodicTests(this.schoolInfoId, startDate, endDate).subscribe((data) => {
      this.periodicTestsData = data['content'];
    }, error => {
      this.periodicTestsData = [];
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }
}
