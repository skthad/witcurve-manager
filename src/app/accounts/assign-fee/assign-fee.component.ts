import {Component, Input, OnInit, ViewChild} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../_service/auth.service';
import {AccountsService} from '../../_service/accounts.service';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';

@Component({
  selector: 'app-assignFee',
  templateUrl: './assign-fee.component.html',
  styleUrls: ['./assign-fee.component.scss']
})

export class AssignFeeComponent implements OnInit {
  @Input() userContext;
  @Input() schoolInfoId;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  grade; // Selected Grade
  standardId; // Selected Section
  studentsDataRaw = []; // Stores data from getStudentsByStandardId
  studentsFeesDetails = []; // stores selected standard student fees Details
  displayedColumns = ['admissionId', 'name', 'dateOfJoining', 'totalFee', 'fullYearPayment', 'feePaid', 'dueAmount', 'action'];
  studentTableDetails = []; // stores all the table details
  dataSource: MatTableDataSource<any>;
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
    this.getTableData();
  }

  // gets Table Data
  getTableData() {
    this.studentsDataRaw = null;
    this.studentsFeesDetails = null;
    this.studentTableDetails = [];
    forkJoin(
      this.accountsService.getStudentsByStandardId(this.standardId),
      this.accountsService.getSFSByStandardIdAndSessionId(this.standardId , this.userContext.currentAcademicSession.id)
    ).subscribe(([r1 , r2]) => {
      this.studentsDataRaw = r1;
      this.studentsFeesDetails = r2;
      for (let i = 0; i < this.studentsDataRaw.length; i++) {
        if (this.studentsFeesDetails) {
          for (let j = 0; j < this.studentsFeesDetails.length; j++) {
            if (this.studentsDataRaw[i].id === this.studentsFeesDetails[j].studentId) {
              this.studentTableDetails.push({
                'admissionId': this.studentsDataRaw[i].admissionId,
                'name': this.studentsDataRaw[i].firstName,
                'dateOfJoining':  this.moment(this.studentsDataRaw[i].admissionDate).format('DD/MM/YYYY'),
                'totalFee': this.studentsFeesDetails[j].totalAmount,
                'fullYearPayment': this.studentsFeesDetails[j].totalAmount - this.studentsFeesDetails[j].totalOneTimeDiscount,
                'feePaid': this.studentsFeesDetails[j].paidAmount,
                'dueAmount': this.studentsFeesDetails[j].dueAmount
              });
            } else {
              this.studentTableDetails.push({
                'admissionId': this.studentsDataRaw[i].admissionId,
                'name': this.studentsDataRaw[i].firstName,
                'dateOfJoining':  this.moment(this.studentsDataRaw[i].admissionDate).format('DD/MM/YYYY'),
                'totalFee': 'NA',
                'fullYearPayment': 'NA',
                'feePaid': 'NA',
                'dueAmount': 'NA'
              });
            }
          }
        } else {
          this.studentTableDetails.push({
            'admissionId': this.studentsDataRaw[i].admissionId,
            'name': this.studentsDataRaw[i].firstName,
            'dateOfJoining':  this.moment(this.studentsDataRaw[i].admissionDate).format('DD/MM/YYYY'),
            'totalFee': 'NA',
            'fullYearPayment': 'NA',
            'feePaid': 'NA',
            'dueAmount': 'NA'
          });
        }
      }
      console.log(this.studentTableDetails);
      this.dataSource = new MatTableDataSource(this.studentTableDetails);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.displayTable = true;
    });
  }
}
