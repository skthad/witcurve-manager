import {Component, Input, OnInit} from '@angular/core';
import * as moment from 'moment';
import { MatDialog } from '@angular/material/dialog';
import {FeeTypeDialogComponent} from './Fee-Type-Dialog/Fee-TypeDialog.component';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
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
  currentFeeTypeId;
  currentFeeTypeName; // to display in LC after changing in RC
  checked;
  count;
  isSaved = true;
  activefee = false;
  sendData = [];
  descIdName: object = {};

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

  getDataForAcedemicSessionAndClass() {
    this.accountsService.getByAcademicSessionIdAndGrade(this.selectedYearId, this.selectedGradeId).subscribe(data => {
      this.academicSessionAndGrade = data;
    });
  }

  selectedClassChanged(ev) {
    this.selectedGradeId = ev;
    this.getDataForAcedemicSessionAndClass();
    this.selectedFeeTypeInLC = null;
    this.showDescriptionBox = false;
    this.displayAddType = true;
    this.showFeeContainer = true;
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
    });
  }

  onSelectingNewFeeTypeInLC(feeType) {
    this.currentFeeTypeId = feeType;
    this.showDescriptionBox = true;
    this.selectedFeeTypeInLC = feeType.feeTypeId;
    for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
      if (this.selectedFeeTypeInLC === this.academicSessionAndGrade[i].feeTypeId) {
        this.existingFeeTypeDescRows = this.academicSessionAndGrade[i].sessionFeeDescriptions;
        this.activefee = true;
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
      }
    }
  }


  onSaving() {
    this.count = 0;
    for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
      if (this.selectedFeeTypeInLC === this.academicSessionAndGrade[i].feeTypeId) {
        this.count++;
      }
    }
    if (this.count > 1) {
      this.toastr.error('There are duplicate fee types', 'Duplicates');
    } else {
      for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
        if (this.selectedFeeTypeInLC === this.academicSessionAndGrade[i].feeTypeId) {
          this.academicSessionAndGrade[i].sessionFeeDescriptions = this.existingFeeTypeDescRows;
          this.sendData[0] = this.academicSessionAndGrade[i];
          this.accountsService.saveOrUpdate(this.selectedGradeId, this.selectedYearId, this.sendData).subscribe(() => {
            this.getDataForAcedemicSessionAndClass();
            this.toastr.success('Updated Fee-Type', 'Success');
          }, (err) => {
            this.toastr.error('Something went Wrong', 'failed');
          });
        }
      }
      this.isSaved = !this.isSaved;
    }
  }
  onCanceling() {
    this.showDescriptionBox = !this.showDescriptionBox;
    this.selectedFeeTypeInLC = null;
    this.getDataForAcedemicSessionAndClass();
  }

  onEdit() {
    this.isSaved = !this.isSaved;
  }

}
