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

  allFeeTypes = [];

  allDescriptionTypes = [];

  completeObject: any = [];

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
  selectedFeeTypeInLC; // which fee type is selected to  show in descblock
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
  sendData = [];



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

    this.accountsService.getAcademicSessionsBySchoolInfo(this.schoolInfoId).subscribe(data => {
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
      }
    }
    this.accountsService.getStandardListBySchoolInfoId(this.schoolInfoId).subscribe(data => {
      this.classes = data;
      this.getGrades(); // intilize grades array
    });
  }

  selectedYearChanged(yearId) {
    this.selectedYearId = yearId;
    if (this.displayAddType) {
      this.displayAddType = false;
      this.showFeeContainer = false;
      this.selectedGradeId = null;
    }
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
    this.accountsService.getByAcademicSessionIdAndGrade(this.selectedYearId, this.selectedGradeId).subscribe(data => {
      this.completeObject = data;
    });
    this.selectedFeeTypeInLC = null;
    this.showDescriptionBox = false;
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
    // this.getExistingDescIds();
  }

  // getExistingDescIds() {
  //   for (let i = 0; i < this.existingFeeTypeDescRows.length; i++) {
  //     this.existingDescIds.push(this.existingFeeTypeDescRows[i].feeDescriptionId);
  //   }
  // }

  addDescRow() {
    let lastRow;
    for (let i = 0; i < this.completeObject.length; i++) {
      if (this.completeObject[i].feeTypeId === this.selectedFeeTypeInLC) {
        if (this.completeObject[i].sessionFeeDescriptions.length > 1) {
        lastRow = this.completeObject[i].sessionFeeDescriptions.length;
        if (this.completeObject[i].sessionFeeDescriptions[lastRow - 1].feeDescriptionId &&
          this.completeObject[i].sessionFeeDescriptions[lastRow - 1].amount) {
          this.existingFeeTypeDescRows.push({
            // 'feeDescriptionId': this.selectedDescId,
            // 'amount': this.amount,
            // 'required': this.requied
            'feeDescriptionId': null,
            'amount': null,
            'required': false
          });
        }
        } else {
          this.existingFeeTypeDescRows.push({
            // 'feeDescriptionId': this.selectedDescId,
            // 'amount': this.amount,
            // 'required': this.requied
            'feeDescriptionId': null,
            'amount': null,
            'required': false
          });
        }
      }
    }
  }

  getSelectedDescId(ev) {
    let lastRow;
    for (let i = 0; i < this.existingFeeTypeDescRows.length; i++) {
      // if (this.completeObject[i].feeTypeId === this.selectedFeeTypeInLC) {
        lastRow = this.existingFeeTypeDescRows.length;
        this.existingFeeTypeDescRows[lastRow].feeDescriptionId = ev.id;
      // }
    }
    // this.selectedDescId = ev.id;
  }

  getAmount(ev) {
    let lastRow;
    for (let i = 0; i < this.completeObject.length; i++) {
      if (this.completeObject[i].feeTypeId === this.selectedFeeTypeInLC) {
        lastRow = this.completeObject[i].sessionFeeDescriptions.length;
        this.completeObject[i].sessionFeeDescriptions[lastRow].amount = ev.data;
      }
    }
      // this.amount = Number(ev.data);
  }

  onChecked(ev) {
    let lastRow;
    for (let i = 0; i < this.completeObject.length; i++) {
      if (this.completeObject[i].feeTypeId === this.selectedFeeTypeInLC) {
        lastRow = this.completeObject[i].sessionFeeDescriptions.length;
        this.completeObject[i].sessionFeeDescriptions[lastRow].required = ev.checked;
      }
    }
    // this.requied = ev.checked;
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
          this.sendData[0] = this.completeObject[i];
          this.accountsService.saveOrUpdate(this.selectedGradeId, this.selectedYearId, this.sendData).subscribe(() => {
            this.toastr.success('Saved', 'Success');
            this.toastr.error('Saved', 'Success');
          });
          this.accountsService.getByAcademicSessionIdAndGrade(this.selectedYearId, this.selectedGradeId).subscribe(data => {
            this.completeObject = data;
          });
          this.totalAmount = 0;
        }
      }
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
