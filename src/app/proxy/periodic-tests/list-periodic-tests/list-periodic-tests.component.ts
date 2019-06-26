import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../../_service/auth.service';
import { AuthoritiesService } from '../../../_service/authorities.service';
import { StaffService } from '../../../_service/staff.service';
import { ToastrService } from 'ngx-toastr';
import * as moment from 'moment';

@Component({
  selector: 'app-list-periodic-tests',
  templateUrl: './list-periodic-tests.component.html',
  styleUrls: ['../periodic-tests.scss'],
})
export class ListPeriodicTestsComponent implements OnInit {
  userContext: any;
  isTeachingStaff = false;
  schoolInfoId;
  startDate;
  endDate;

  totalElements = 0;
  page = 0;
  size = 5;

  testsData = [];

  constructor(
    private router: Router,
    private authoritiesService: AuthoritiesService,
    private staffService: StaffService,
    private toastr: ToastrService,
    private authenticationService: AuthenticationService) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      this.startDate = moment(new Date(this.userContext.currentSessionStartDate)).format('YYYY-MM-DD');
      this.endDate = moment(this.userContext.currentSessionEndDate).format('YYYY-MM-DD');
      this.getPeriodicTests();
    }
  }

  goToTestCreation() {
    this.router.navigate(['/proxy/periodic-tests/create'], {queryParams : {edit: false}});
  }

  pageChanged($e) {
    if ($e) {
      this.page = $e.pageIndex;
      this.getPeriodicTests();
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

}
