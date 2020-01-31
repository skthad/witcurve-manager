import {Component, Input, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../_service/auth.service';
import {AccountsService} from '../../_service/accounts.service';
import * as moment from 'moment';

@Component({
  selector: 'app-assignFee',
  templateUrl: './assign-fee.component.html',
  styleUrls: ['./assign-fee.component.scss']
})

export class AssignFeeComponent implements OnInit {
  @Input() userContext;
  @Input() schoolInfoId;
  grade; // Selected Grade
  standardId; // Selected Section
  studentsData = []; // Stores data from getStudentsByStandardId
  academicYearBySchoolInfo = []; // Stores academic years
  currentAcademicSessionId; // stores current academic session id

  constructor(private router: Router,
              private authenticationService: AuthenticationService,
              private accountsService: AccountsService) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
    }
  }

  changeClass(event) {
    this.grade = event;
    this.standardId = null;
  }

  sectionChanged(ev) {
    this.standardId = ev;
    this.findSessionId();
    this.studentsData = null;
    this.accountsService.getStudentsByStandardId(this.standardId).subscribe(data => {
      this.studentsData = data;
    });
  }

  findSessionId() {
    this.currentAcademicSessionId = null;
    this.academicYearBySchoolInfo = null;
    this.accountsService.getAcademicSessionsBySchoolInfo(this.schoolInfoId).subscribe(data => {
      this.academicYearBySchoolInfo = data;
      for (let i = 0; i < this.academicYearBySchoolInfo.length; i++) {
        if (Number(moment(new Date(this.academicYearBySchoolInfo[i].startDate)).format('YYYY')) === (new Date()).getFullYear()) {
          this.currentAcademicSessionId = this.academicYearBySchoolInfo[i].id;
        }
      }
    });
  }
}
