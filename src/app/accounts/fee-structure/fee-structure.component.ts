import {Component, Input, OnInit} from '@angular/core';
import * as moment from 'moment';
import { MatDialog } from '@angular/material/dialog';
import {FeeTypeDialogComponent} from './Fee-Type-Dialog/Fee-TypeDialog.component';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {AccountsService} from '../../_service/accounts.service';
import {ConfirmPopupService} from '../../shared/confirm-popup/confirm-popup.service';
import {ConformationDialogComponent} from './conformation dialog/conformationDialog.component';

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
  academicSessionAndGrade: any = [];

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
  currentFeeTypeId; // it is not an id it contains Feetype from academicSessionAndGrade
  currentFeeTypeName; // to display in LC after changing in RC
  checked;
  count;
  isSaved = true;
  sendData = [];
  descIdName: object = {};
  existingFeeId = [];
  existingFeeDesc = [];
  hasDup;

  constructor(public dialog: MatDialog,
              private authenticationService: AuthenticationService,
              private router: Router,
              private toastr: ToastrService,
              private accountsService: AccountsService, ) {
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
    this.disableAddType = false;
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

  getDataForAcedemicSessionAndClass() {
    this.accountsService.getByAcademicSessionIdAndGrade(this.selectedYearId, this.selectedGradeId).subscribe(data => {
      this.academicSessionAndGrade = data;
    });
  }

  selectedClassChanged(ev) {
    this.selectedGradeId = ev;
    this.currentFeeTypeId = null;
    this.existingFeeTypeDescRows = null;
    this.showDescriptionBox = false;
    this.isSaved = true;
    this.accountsService.getByAcademicSessionIdAndGrade(this.selectedYearId, this.selectedGradeId).subscribe(data => {
      this.academicSessionAndGrade = data;
      if (this.academicSessionAndGrade.length > 0) {
        this.currentFeeTypeId = null;
        this.existingFeeTypeDescRows = null;
        this.currentFeeTypeId = this.academicSessionAndGrade[0];
        this.selectedFeeTypeInLC = this.academicSessionAndGrade[0].feeTypeId;
        this.existingFeeTypeDescRows = this.academicSessionAndGrade[0].sessionFeeDescriptions;
        for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
          this.existingFeeId.push(this.academicSessionAndGrade[i].feeTypeId);
        }
        this.showDescriptionBox = true;
      }
    });
    // this.selectedFeeTypeInLC = null;
    // this.showDescriptionBox = true;
    this.displayAddType = true;
    this.showFeeContainer = true;
    this.disableAddType = false;
    for (let i = 0; i < this.allDescriptionTypes.length; i++) {
      this.descIdName[this.allDescriptionTypes[i].id] = this.allDescriptionTypes[i].name;
    }
  }

  selectInstallmentFromSessionAndClass() {
    const dialogRef = this.dialog.open(FeeTypeDialogComponent, {
      data: {
        allFeeTypes : this.allFeeTypes,
        academicSessionAndGrade : this.academicSessionAndGrade,
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      this.academicSessionAndGrade.push({
        'feeTypeName': result.name,
        'feeTypeId': result.id,
        'sessionFeeDescriptions': []
      });
      this.existingFeeId.push(result.id);
      this.disableAddType = true;
      this.selectedFeeTypeInLC = result.id;
      this.currentFeeTypeId = this.academicSessionAndGrade[this.academicSessionAndGrade.length - 1];
      this.existingFeeTypeDescRows = [];
      this.addDescRow();
      this.isSaved = false;
      this.showDescriptionBox = true;
    });
  }

  onSelectingNewFeeTypeInLC(feeType) {
    if (feeType.feeTypeId !== this.selectedFeeTypeInLC) {
      if (!this.isSaved) {
        const dialogRef = this.dialog.open(ConformationDialogComponent, {
          width: '350px',
        });
        dialogRef.afterClosed().subscribe(result => {
          if (result === 'continue') {
            this.currentFeeTypeId = feeType;
            this.showDescriptionBox = true;
            this.selectedFeeTypeInLC = feeType.feeTypeId;
            this.isSaved = true;
            for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
              if (this.selectedFeeTypeInLC === this.academicSessionAndGrade[i].feeTypeId) {
                this.existingFeeTypeDescRows = this.academicSessionAndGrade[i].sessionFeeDescriptions;
              }
            }
          }
        });
      }
      if (this.isSaved) {
        this.currentFeeTypeId = feeType;
        this.showDescriptionBox = true;
        this.selectedFeeTypeInLC = feeType.feeTypeId;
        this.isSaved = true;
        for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
          if (this.selectedFeeTypeInLC === this.academicSessionAndGrade[i].feeTypeId) {
            this.existingFeeTypeDescRows = this.academicSessionAndGrade[i].sessionFeeDescriptions;
          }
        }
      }
    }
  }

  addDescRow() {
    this.existingFeeTypeDescRows.push({
      'feeDescriptionId': null,
      'amount': null,
      'required': false
    });
  }

  getFeeTypeFromDescription(ev) {
    this.selectedFeeTypeInLC = ev;
    for (let i = 0; i < this.allFeeTypes.length; i++) {
      if (this.selectedFeeTypeInLC === this.allFeeTypes[i].id) {
        this.currentFeeTypeName = this.allFeeTypes[i].name;
      }
    }
    for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
      if (this.currentFeeTypeId === this.academicSessionAndGrade[i]) {
        this.academicSessionAndGrade[i].feeTypeId = ev;
        this.academicSessionAndGrade[i].feeTypeName = this.currentFeeTypeName;
        this.existingFeeId[i] = ev;
      }
    }
  }

  // checkDuplicateFeeDesc() {
  //   for (let i = 0; i < this.existingFeeTypeDescRows.length; i++) {
  //     this.existingFeeDesc.push(this.existingFeeTypeDescRows[i].feeDescriptionId);
  //   }
  //   let hasDup = this.existingFeeDesc.some((val, i) => {
  //     return this.existingFeeDesc.indexOf(val) != i;
  //   });
  // }


  onSaving() {
    // this.count = 0;
    // for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
    //   if (this.selectedFeeTypeInLC === this.academicSessionAndGrade[i].feeTypeId) {
    //     this.count++;
    //   }
    // }
    // if (this.count > 1) {
    //   this.toastr.error('There are duplicate fee types', 'Duplicates');
    // } else {
      for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
        if (this.selectedFeeTypeInLC === this.academicSessionAndGrade[i].feeTypeId) {
          // this.checkDuplicateFeeDesc();
          this.existingFeeDesc = [];
          for (let j = 0; j < this.existingFeeTypeDescRows.length; j++) {
            this.existingFeeDesc.push(this.existingFeeTypeDescRows[j].feeDescriptionId);
          }
          this.hasDup = null;
          this.hasDup = this.existingFeeDesc.some((val, k) => {
            return this.existingFeeDesc.indexOf(val) != k;
          });
          if (!this.hasDup) {
          this.academicSessionAndGrade[i].sessionFeeDescriptions = this.existingFeeTypeDescRows;
          this.sendData[0] = this.academicSessionAndGrade[i];
          this.accountsService.saveOrUpdate(this.selectedGradeId, this.selectedYearId, this.sendData).subscribe(() => {
            this.getDataForAcedemicSessionAndClass();
            this.toastr.success('Updated Fee-Type', 'Success');
            this.disableAddType = false;
            this.isSaved = !this.isSaved;
          }, (err) => {
            this.toastr.error('Fill the Empty Fields', 'failed');
          });
        }
          if (this.hasDup) {
            this.toastr.error('Has Duplicate Fee Descriptions');
          }
        }
      }
    // }
  }
  onCanceling() {
    this.showDescriptionBox = this.showDescriptionBox;
    this.selectedFeeTypeInLC = null;
    this.isSaved = true;

    this.accountsService.getByAcademicSessionIdAndGrade(this.selectedYearId, this.selectedGradeId).subscribe(data => {
      this.academicSessionAndGrade = data;
      if (this.academicSessionAndGrade.length > 0) {
        this.currentFeeTypeId = null;
        this.existingFeeTypeDescRows = null;
        this.currentFeeTypeId = this.academicSessionAndGrade[0];
        this.selectedFeeTypeInLC = this.academicSessionAndGrade[0].feeTypeId;
        this.existingFeeTypeDescRows = this.academicSessionAndGrade[0].sessionFeeDescriptions;
        for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
          this.existingFeeId[i] = this.academicSessionAndGrade[i].feeTypeId;
        }
        this.showDescriptionBox = true;
      }
    });
    // this.getDataForAcedemicSessionAndClass();
    this.disableAddType = false;
  }

  onEdit() {
    this.isSaved = !this.isSaved;
  }

}
