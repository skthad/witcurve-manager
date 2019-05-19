import { Component, Input, OnInit } from '@angular/core';
import { AuthenticationService } from '../../../_service/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { StandardService } from '../../../_service/standard.service';
import * as moment from 'moment';

@Component({
  selector: 'app-create-test',
  templateUrl: './create-test.component.html',
  styleUrls: ['../tests.scss'],
})
export class CreateTestComponent implements OnInit {
  test = {
    date: new Date(),
    description: ''
  };
  userContext;
  maxDate = new Date();
  minDate = new Date();
  standardId;
  courseId;
  allScdsData = [];
  daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private route: ActivatedRoute,
              private standardService: StandardService) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.maxDate = new Date(this.userContext.currentSessionEndDate);
      this.standardId = this.route.snapshot.queryParamMap.get('standardId');
      this.courseId = this.route.snapshot.queryParamMap.get('courseId');
      this.standardService.getSCDByStandardId(this.standardId).subscribe((data) => {
        this.allScdsData = data;
        this.dateChanged();
      })
    }
  }

  dateChanged() {
    console.log(this.test.date);
    for (const scd of this.allScdsData) {
      if (!scd.gsd.recess && scd.dayOfWeek === this.daysOfWeek[moment(this.test.date).isoWeekday() - 1]) {
        console.log(scd);
      }
    }
  }
}
