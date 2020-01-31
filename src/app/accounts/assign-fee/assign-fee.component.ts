import {Component, Input, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../_service/auth.service';
import {AccountsService} from '../../_service/accounts.service';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';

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
  studentsDataRaw = []; // Stores data from getStudentsByStandardId
  academicYearBySchoolInfo = []; // Stores academic years
  currentAcademicSessionId; // stores current academic session id
  studentsFeesDetails = []; // stores selected standard student fees Details
  displayedColumns = ['admissionId', 'name', 'dateOfJoining'];
  studentTableDetails = [];
  dataSource;
  displayTable = false;
  moment = moment;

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
    this.displayTable = false;
  }

  sectionChanged(ev) {
    this.standardId = ev;
    this.findSessionId();
  }

  // stores current year Id in currentAcademicSessionId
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
      this.getTableData();
    });
  }

  // gets Table Data
  getTableData() {
    this.studentsDataRaw = null;
    this.studentTableDetails = [];
    forkJoin(
      this.accountsService.getStudentsByStandardId(this.standardId),
      this.accountsService.getByStandardIdAndSessionIdCopy(this.standardId , this.currentAcademicSessionId)
    ).subscribe(([r1 , r2]) => {
      this.studentsDataRaw = r1;
      this.studentsFeesDetails = r2;
      for (let i = 0; i < this.studentsDataRaw.length; i++) {
        this.studentTableDetails.push({
          'admissionId': this.studentsDataRaw[i].admissionId,
          'name': this.studentsDataRaw[i].firstName,
          'dateOfJoining':  this.moment(this.studentsDataRaw[i].admissionDate).format('DD/MM/YYYY'),
        });
      }
      this.dataSource = this.studentTableDetails;
      this.displayTable = true;
    });
  }


}
