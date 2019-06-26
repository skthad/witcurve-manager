import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../../_service/auth.service';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef, MatStepper } from '@angular/material';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { GlobalConstantsService } from '../../../_service/global-constants.service';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';
import { StandardService } from '../../../_service/standard.service';

@Component({
  selector: 'app-create-periodic-tests',
  templateUrl: './create-periodic-tests.component.html',
  styleUrls: ['create-periodic-tests.scss'],
})
export class CreatePeriodicTestsComponent implements OnInit {
  userContext: any;
  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;
  schoolInfoId;

  testName: any;
  testDesc: any;

  /***Dates in {year:,month:, day:}*/
  datesSelected = [];
  /***Dates in {year-month-day:}*/
  selectedDates = [];
  today = new Date();
  minDate = {year: this.today.getFullYear(), month: this.today.getMonth() + 1, day: this.today.getDate()};
  maxDate;
  moment = moment;

  classesNames = [];
  classesIdWithNames = {};

  periodicTest = {};
  testGradeStatus = {};
  constructor(
    private router: Router,
    private authenticationService: AuthenticationService,
    private _formBuilder: FormBuilder,
    private toastr: ToastrService,
    private globalConstantService: GlobalConstantsService,
    private dialog: MatDialog) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      const maxDate = new Date(this.userContext.currentSessionEndDate);
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.classesNames = this.globalConstantService.getAllClassesWithIds();
      this.classesIdWithNames = this.globalConstantService.getClassWithNames();
      this.maxDate = {year: maxDate.getFullYear(), month: maxDate.getMonth() + 1, day: maxDate.getDate()};
      this.createFirstFormGroup();
    }
  }

  createFirstFormGroup() {
    this.firstFormGroup = this._formBuilder.group({
      testName: [this.testName ? this.testName : '', [Validators.required]],
      testDesc: [this.testDesc ? this.testDesc : ' ', []],
    });
  }

  firstStepSubmit(stepper: MatStepper) {
    if (this.firstFormGroup.valid) {
     if (this.selectedDates.length > 0) {
       this.periodicTest = {
         name: this.firstFormGroup.controls.testName.value,
         description: this.firstFormGroup.controls.testDesc.value,
         dates: this.selectedDates,
       };
       stepper.next();
     } else {
       this.toastr.error(`Please select atleast one date`, 'Error', { closeButton: true });
       return;
     }
    } else {
      if (!this.firstFormGroup.controls.testName.value) {
        this.toastr.error(`Please enter name`, 'Error', { closeButton: true });
      }
    }
  }

  secondStepSubmit(stepper: MatStepper) {
    if (!this.periodicTest['classes'] || this.periodicTest['classes'].length === 0) {
      this.toastr.error(`Please select atleast one grade`, 'Error', { closeButton: true });
      return;
    } else {
      if (!this.periodicTest['courses']) {
        this.periodicTest['courses'] = {};
        for (const grade of this.periodicTest['classes']) {
          if (!this.periodicTest['courses'][grade]) {
            this.periodicTest['courses'][grade] = [];
          }
        }
      }
      stepper.next();
    }
  }

  classeSelected(grade) {
    if (!this.periodicTest['classes']) {
      this.periodicTest['classes'] = [grade];
    } else {
      if (this.periodicTest['classes'].includes(grade)) {
        const i = this.periodicTest['classes'].indexOf(grade);
        this.periodicTest['classes'].splice(i, 1);
      } else {
        this.periodicTest['classes'].push(grade);
      }
    }
  }

  change(value) {
    this.selectedDates = [];
    this.datesSelected = value;
    for(const day of this.datesSelected) {
      this.selectedDates.push(day.year + '-' + (parseInt(day.month) < 10 ? '0' + parseInt(day.month): parseInt(day.month)) + '-' +
        (parseInt(day.day) < 10 ? '0' + parseInt(day.day): parseInt(day.day)));
    }
  }

  selectCourseSlots(grade) {
    const dialogRef = this.dialog.open(TestCourseAllocationDialog, {
      disableClose: true,
      width: '800px',
      data: {
        selectedGrade: grade,
        schoolInfoId: this.schoolInfoId,
        dates: this.selectedDates,
        testName: this.periodicTest['name'],
        testDec: this.periodicTest['description'],
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {

      }
    });
  }

  goToAllTests() {
    this.router.navigate(['/proxy/periodic-tests/list'], {queryParams : {edit: false}});
  }

}

@Component({
  selector: 'test-course-allocation-dialog',
  templateUrl: 'test-course-allocation-dialog.html',
})
export class TestCourseAllocationDialog {
  selectedGrade;
  testName;
  testDec;
  schoolInfoId;
  dates;
  courseTeachersForGrade;
  periodicSlots = {};
  moment = moment;

  constructor(
    public dialogRef: MatDialogRef<TestCourseAllocationDialog>,
    private toastr: ToastrService,
    private standardService: StandardService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit() {
    this.selectedGrade = this.data.selectedGrade;
    this.testName = this.data.testName;
    this.testDec = this.data.testDec;
    this.schoolInfoId = this.data.schoolInfoId;
    this.dates = this.data.dates;

    this.dates.sort((a,b) => {return new Date(a).getTime() - new Date(b).getTime()});
    this.dates.map((date) => {this.periodicSlots[date] = {courseTeacherIds: [null], fullMarks: [null]}})

    this.standardService.getACourseUniqueActiveCoursTeachersByGradeAndSchoolInfoId(this.schoolInfoId, this.selectedGrade).subscribe((data) => {
      this.courseTeachersForGrade = data;
    })
  }

  courseChanged(date, idIndex) {
    this.periodicSlots[date]['fullMarks'][idIndex] = 50;
  }

  deleteCourseForDate(date, index) {
    this.periodicSlots[date]['courseTeacherIds'].splice(index, 1);
    this.periodicSlots[date]['fullMarks'].splice(index, 1);
  }

  addCourseDropDownForDate(date) {
    this.periodicSlots[date]['courseTeacherIds'].push(null);
    this.periodicSlots[date]['fullMarks'].push(null);
  }

  saveSlotCourses() {
    this.getDataForPeriodicTests();
  }

  getDataForPeriodicTests() {
    const data = [];
    const basicData = {
      "name": this.testName,
      "description": this.testDec,
      "type": "PERIODIC_TEST",
      "grade": this.selectedGrade,
      "schoolInfoId": this.schoolInfoId,
      "fullMarks": 100,
      "courseTeacher": {
        "id": 1032
      }
    }
    for (const date of Object.keys(this.periodicSlots)) {
      const courseTeacherIds = this.periodicSlots[date]['courseTeacherIds'];
      if (courseTeacherIds) {
        for (let i = 0; i < courseTeacherIds.length; i++) {
          if (courseTeacherIds[i]) {
            const obj = {
              ...basicData,
              "fullMarks": this.periodicSlots[date]['fullMarks'][i],
              "courseTeacher": {
                "id": courseTeacherIds[i]
              }
            }
            data.push(obj);
          }
        }
      }
    }
    console.log(data);
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
