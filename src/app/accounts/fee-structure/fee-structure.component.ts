import {Component, Input, OnInit} from '@angular/core';
import * as moment from 'moment';
import { MatDialog } from '@angular/material/dialog';
import {FeeTypeDialogComponent} from './Fee-Type-Dialog/Fee-TypeDialog.component';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {TwoDigitDecimaNumberDirective} from '../../shared/directives/limt-two-decimals.directive';
import {AccountsService} from '../../_service/accounts.service';

@Component({
  selector: 'app-structure',
  templateUrl: './fee-structure.component.html',
  styleUrls: ['./fee-structure.component.scss']
})

export class FeeStructureComponent implements OnInit {
  academicYearBySchoolInfo = [];
  classes = [];

  allFeeTypes = [
    // {
    //   'createdBy': '1000-cbse-admin',
    //   'createdDate': '2019-11-16T15:04:04Z',
    //   'lastModifiedBy': '1000-cbse-admin',
    //   'lastModifiedDate': '2019-11-16T17:00:51Z',
    //   'id': 9,
    //   'schoolInfoId': 1000,
    //   'name': 'Installment-1',
    //   'type': 'FEE_TYPE'
    // },
    // {
    //   'createdBy': '1000-cbse-admin',
    //   'createdDate': '2019-11-24T16:35:36Z',
    //   'lastModifiedBy': '1000-cbse-admin',
    //   'lastModifiedDate': '2019-11-24T16:35:36Z',
    //   'id': 10,
    //   'schoolInfoId': 1000,
    //   'name': 'Installment-2',
    //   'type': 'FEE_TYPE'
    // },
    // {
    //   'createdBy': '1000-cbse-admin',
    //   'createdDate': '2019-11-25T13:29:19Z',
    //   'lastModifiedBy': '1000-cbse-admin',
    //   'lastModifiedDate': '2019-11-25T13:29:19Z',
    //   'id': 11,
    //   'schoolInfoId': 1000,
    //   'name': 'Installment-3',
    //   'type': 'FEE_TYPE'
    // },
    // {
    //   'createdBy': 'wcadmin',
    //   'createdDate': '2019-12-16T15:36:49Z',
    //   'lastModifiedBy': 'wcadmin',
    //   'lastModifiedDate': '2019-12-16T15:37:14Z',
    //   'id': 20,
    //   'schoolInfoId': 1000,
    //   'name': 'Installment-4',
    //   'type': 'FEE_TYPE'
    // }
  ];

  allDescriptionTypes = [
    // {
    //   'createdBy': '1000-cbse-admin',
    //   'createdDate': '2019-11-16T14:40:57Z',
    //   'lastModifiedBy': '1000-cbse-admin',
    //   'lastModifiedDate': '2019-11-16T14:40:57Z',
    //   'id': 5,
    //   'schoolInfoId': 1000,
    //   'name': 'Description-1',
    //   'type': 'FEE_DESCRIPTION'
    // },
    // {
    //   'createdBy': '1000-cbse-admin',
    //   'createdDate': '2019-11-16T14:44:39Z',
    //   'lastModifiedBy': '1000-cbse-admin',
    //   'lastModifiedDate': '2019-11-16T16:53:32Z',
    //   'id': 8,
    //   'schoolInfoId': 1000,
    //   'name': 'Description-2',
    //   'type': 'FEE_DESCRIPTION'
    // },
    // {
    //   'createdBy': 'wcadmin',
    //   'createdDate': '2019-12-16T15:35:49Z',
    //   'lastModifiedBy': 'wcadmin',
    //   'lastModifiedDate': '2019-12-16T15:35:49Z',
    //   'id': 18,
    //   'schoolInfoId': 1000,
    //   'name': 'Description-3',
    //   'type': 'FEE_DESCRIPTION'
    // },
    // {
    //   'createdBy': 'wcadmin',
    //   'createdDate': '2019-12-16T15:35:49Z',
    //   'lastModifiedBy': 'wcadmin',
    //   'lastModifiedDate': '2019-12-16T15:35:49Z',
    //   'id': 19,
    //   'schoolInfoId': 1000,
    //   'name': 'Description-4',
    //   'type': 'FEE_DESCRIPTION'
    // },
    // {
    //   'createdBy': 'wcadmin',
    //   'createdDate': '2019-12-16T15:38:22Z',
    //   'lastModifiedBy': 'wcadmin',
    //   'lastModifiedDate': '2019-12-16T15:38:46Z',
    //   'id': 21,
    //   'schoolInfoId': 1000,
    //   'name': 'Description-5',
    //   'type': 'FEE_DESCRIPTION'
    // },
    // {
    //   'createdBy': '1000-cbse-admin',
    //   'createdDate': '2019-12-17T10:25:31Z',
    //   'lastModifiedBy': '1000-cbse-admin',
    //   'lastModifiedDate': '2019-12-17T10:25:31Z',
    //   'id': 22,
    //   'schoolInfoId': 1000,
    //   'name': 'Description-6',
    //   'type': 'FEE_DESCRIPTION'
    // },
    // {
    //   'createdBy': '1000-cbse-admin',
    //   'createdDate': '2019-12-17T10:25:43Z',
    //   'lastModifiedBy': '1000-cbse-admin',
    //   'lastModifiedDate': '2019-12-17T10:25:43Z',
    //   'id': 23,
    //   'schoolInfoId': 1000,
    //   'name': 'Description-7',
    //   'type': 'FEE_DESCRIPTION'
    // },
    // {
    //   'createdBy': '1000-cbse-admin',
    //   'createdDate': '2019-12-17T10:25:50Z',
    //   'lastModifiedBy': '1000-cbse-admin',
    //   'lastModifiedDate': '2019-12-17T10:25:50Z',
    //   'id': 24,
    //   'schoolInfoId': 1000,
    //   'name': 'Description-8',
    //   'type': 'FEE_DESCRIPTION'
    // },
    // {
    //   'createdBy': '1000-cbse-admin',
    //   'createdDate': '2019-12-17T10:25:54Z',
    //   'lastModifiedBy': '1000-cbse-admin',
    //   'lastModifiedDate': '2019-12-17T10:25:54Z',
    //   'id': 25,
    //   'schoolInfoId': 1000,
    //   'name': 'Description-9',
    //   'type': 'FEE_DESCRIPTION'
    // }
  ];

  completeObject: any = [
    // {
    //   'createdBy': 'wcadmin',
    //   'createdDate': '2019-12-19T09:28:44Z',
    //   'lastModifiedBy': 'wcadmin',
    //   'lastModifiedDate': '2019-12-19T09:28:44Z',
    //   'id': 1,
    //   'sessionId': 1000,
    //   'feeTypeId': 9,
    //   'feeTypeName': 'Installment-1',
    //   'grade': 'IX',
    //   'sessionFeeDescriptions': [
    //     {
    //       'createdBy': 'wcadmin',
    //       'createdDate': '2019-12-19T09:28:44Z',
    //       'lastModifiedBy': 'wcadmin',
    //       'lastModifiedDate': '2019-12-19T09:28:44Z',
    //       'id': 1,
    //       'feeDescriptionId': 5,
    //       'feeDescriptionName': 'Description-1',
    //       'amount': 1000.0,
    //       'required': true
    //     },
    //     {
    //       'createdBy': 'wcadmin',
    //       'createdDate': '2019-12-19T09:28:44Z',
    //       'lastModifiedBy': 'wcadmin',
    //       'lastModifiedDate': '2019-12-19T09:28:44Z',
    //       'id': 2,
    //       'feeDescriptionId': 8,
    //       'feeDescriptionName': 'Description-2',
    //       'amount': 2000.0,
    //       'required': false
    //     }
    //   ],
    //   'amount': 3000.0,
    // },
    // {
    //   'createdBy': 'wcadmin',
    //   'createdDate': '2019-12-19T09:28:44Z',
    //   'lastModifiedBy': 'wcadmin',
    //   'lastModifiedDate': '2019-12-19T09:28:44Z',
    //   'id': 1,
    //   'sessionId': 1000,
    //   'feeTypeId': 10,
    //   'feeTypeName': 'Installment-2',
    //   'grade': 'IX',
    //   'sessionFeeDescriptions': [
    //     {
    //       'createdBy': 'wcadmin',
    //       'createdDate': '2019-12-19T09:28:44Z',
    //       'lastModifiedBy': 'wcadmin',
    //       'lastModifiedDate': '2019-12-19T09:28:44Z',
    //       'id': 1,
    //       'feeDescriptionId': 18,
    //       'feeDescriptionName': 'Description-3',
    //       'amount': 10.0,
    //       'required': true
    //     },
    //     {
    //       'createdBy': 'wcadmin',
    //       'createdDate': '2019-12-19T09:28:44Z',
    //       'lastModifiedBy': 'wcadmin',
    //       'lastModifiedDate': '2019-12-19T09:28:44Z',
    //       'id': 2,
    //       'feeDescriptionId': 19,
    //       'amount': 20.0,
    //       'required': true
    //     }
    //   ],
    //   'amount': 30.0
    // },
  ];

  @Input() userContext;
  @Input() schoolInfoId;
  years = []; // stores all the years stores current year, following year and id
  selectedYearId;
  showGrade = false;
  grades = []; // stores all grades with out duplicates
  allGrades = []; // stores all grades may contain duplicates
  selectedGradeId;
  displayAddType = false;
  showFeeContainer = false;
  disableAddType = false;
  showDescriptionBox = false;
  selectedFeeTypeInLC;
  existingFeeTypeDescRows = []; // to store table rows
  existingDescIds = [];
  selectedDescId: number = undefined;
  selectedDescName;
  amount: number = undefined;
  requied: boolean;
  currentFeeTypeId;
  currentFeeTypeName; // to display in LC after changing in RC
  checked;
  count;
  isSaved = true;
  activefee = false;
  totalAmount = 0;



  constructor(public dialog: MatDialog,
              private authenticationService: AuthenticationService,
              private router: Router,
              private toastr: ToastrService,
              private accountsService: AccountsService) {
  }


  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
    }

    this.accountsService.getAcademicSessionBySchoolInfo(this.schoolInfoId).subscribe(data => {
      this.academicYearBySchoolInfo = data;
      this.getYears(); // initilize years array
    });


    this.accountsService.getFeeTypesBySchoolInfoId(this.schoolInfoId).subscribe( data => {
      this.allFeeTypes = data;
    });

    this.accountsService.getFeeDescriptionsBySchoolInfoId(this.schoolInfoId).subscribe(data => {
      this.allDescriptionTypes = data;
    });

    // this.getFeeDescriptionNameAndId();
  }

  getYears() {
    for (let i = 0; i < this.academicYearBySchoolInfo.length; i++) {
      this.years[i] = {
        'currentYear': Number(moment(new Date(this.academicYearBySchoolInfo[i].startDate)).format('YYYY')),
        'followingYear': Number(moment(new Date(this.academicYearBySchoolInfo[i].startDate)).format('YYYY')) + 1,
        'id': this.academicYearBySchoolInfo[i].id,
      };
      // to remove up coming years
      if (this.years[i].currentYear > (new Date()).getFullYear()) {
        this.years.pop();
        console.log(this.years);
      }
    }
    this.accountsService.getStandardListBySchoolInfoId(this.schoolInfoId).subscribe(data => {
      this.classes = data;
      this.getGrades(); // intilize grades array
    });
  }

  selectedYearChanged(yearId) {
    this.selectedYearId = yearId;
    this.showGrade = true;
  }

  getGrades() {
    for (let i = 0 ; i < this.classes.length ; i++) {
      this.allGrades[i] = this.classes[i].grade;
    }
    for (let j = 0 ; j < this.allGrades.length ; j++ ) {
      if (this.grades.indexOf(this.allGrades[j]) === -1) {
        this.grades.push(this.allGrades[j]);
      }
    }
  }

  selectedClassChanged(ev) {
    this.selectedGradeId = ev;
    this.accountsService.getByAcademicSessionIdAndGrade(this.schoolInfoId, this.selectedGradeId).subscribe(data => {
      this.completeObject = data;
    });
    this.displayAddType = true;
    this.showFeeContainer = true;
  }


  selectInstallmentFromSessionAndClass() {
    const dialogRef = this.dialog.open(FeeTypeDialogComponent, {
      data: {
        allFeeTypes : this.allFeeTypes,
        completeObject : this.completeObject,
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      this.completeObject.push({
        'feeTypeName': result.name,
        'feeTypeId': result.id,
        'sessionFeeDescriptions': []
      });
    });
  }

  onSelectingNewFeeTypeInLC(feeType) {
    this.currentFeeTypeId = feeType;
    this.showDescriptionBox = true;
    this.selectedFeeTypeInLC = feeType.feeTypeId;
    for (let i = 0; i < this.completeObject.length; i++) {
      if (this.selectedFeeTypeInLC === this.completeObject[i].feeTypeId) {
        this.existingFeeTypeDescRows = this.completeObject[i].sessionFeeDescriptions;
        this.activefee = true;
      }
    }
    this.getExistingDescIds();
  }

  getExistingDescIds() {
    for (let i = 0; i < this.existingFeeTypeDescRows.length; i++) {
      this.existingDescIds.push(this.existingFeeTypeDescRows[i].feeDescriptionId);
    }
  }

  addDescRow() {
    let lastRow;
    for (let i = 0; i < this.completeObject.length; i++) {
      if (this.completeObject[i].feeTypeId === this.selectedFeeTypeInLC) {
        lastRow = this.completeObject[i].sessionFeeDescriptions.length;
        if (this.completeObject[i].sessionFeeDescriptions[lastRow - 1].feeDescriptionId &&
          this.completeObject[i].sessionFeeDescriptions[lastRow - 1].amount) {
          this.existingFeeTypeDescRows.push({
            'feeDescriptionId': this.selectedDescId,
            'amount': this.amount,
            'required': this.requied
          });
        }
      }
    }
  }

  getSelectedDescId(ev) {
    this.selectedDescId = ev.id;
  }

  getAmount(ev) {
      this.amount = Number(ev.data);
  }

  onChecked(ev) {
    this.requied = ev.checked;
  }

  getFeeTypeFromDescription(ev) {
    this.selectedFeeTypeInLC = ev;
    for (let i = 0; i < this.allFeeTypes.length; i++) {
      if (this.selectedFeeTypeInLC === this.allFeeTypes[i].id) {
        this.currentFeeTypeName = this.allFeeTypes[i].name;
      }
    }
    for (let i = 0; i < this.completeObject.length; i++) {
      if (this.currentFeeTypeId === this.completeObject[i]) {
        this.completeObject[i].feeTypeId = ev;
        this.completeObject[i].feeTypeName = this.currentFeeTypeName;
      }
    }
  }


  onSaving() {
    this.count = 0;
    for (let i = 0; i < this.completeObject.length; i++) {
      if (this.selectedFeeTypeInLC === this.completeObject[i].feeTypeId) {
        this.count++;
      }
    }
    if (this.count > 1) {
      this.toastr.error('There are duplicate fee types', 'Duplicates');
    } else {
      for (let i = 0; i < this.completeObject.length; i++) {
        if (this.selectedFeeTypeInLC === this.completeObject[i].feeTypeId) {
          this.completeObject[i].sessionFeeDescriptions = this.existingFeeTypeDescRows;
          this.getTotalAmount();
          this.completeObject[i].amount = Number(this.totalAmount);
          this.totalAmount = 0;
        }
      }
      this.toastr.success('Saved', 'Success');
      this.isSaved = !this.isSaved;
    }
    console.log(this.completeObject);
  }

  onEdit() {
    this.isSaved = !this.isSaved;
  }
  getTotalAmount() {
    for (let i = 0; i < this.existingFeeTypeDescRows.length; i++) {
      this.totalAmount = Number(this.existingFeeTypeDescRows[i].amount) + Number(this.totalAmount);
    }
  }
}
