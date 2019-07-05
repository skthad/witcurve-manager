import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {AuthenticationService} from '../../../_service/auth.service';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef, MatStepper } from '@angular/material';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { GlobalConstantsService } from '../../../_service/global-constants.service';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';
import { StandardService } from '../../../_service/standard.service';
import { SettingsService } from '../../../_service/settings.service';
import { GlobalService } from '../../../_service/global.service';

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

  basicClassList = [];
  classesNames = [];
  classesIdWithNames = {};

  periodicTest = {};
  testGradeStatus = {};
  periodicTestBindingId;

  editMode = false;
  testDetailsAviabale = false;
  /***This wil be updated for edit mode tests***/
  /***grade: {date: [{courseTeacher: courseTeacher, id: id, fullMarks: num}]}*/
  existingCoursesData = {};
  //@TODO if exisiting class in unselected, have to delete all the tests inside of that class.
  finalPeriodicTestData = {};

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authenticationService: AuthenticationService,
    private toastr: ToastrService,
    private globalConstantService: GlobalConstantsService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    private dialog: MatDialog) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      const maxDate = new Date(this.userContext.currentSessionEndDate);
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.globalService.getStandardListForSchoolInfo().subscribe((res) => {
        this.updateSchoolClassList(res);
        this.classesIdWithNames = this.globalConstantService.getClassWithNames();
        this.maxDate = {year: maxDate.getFullYear(), month: maxDate.getMonth() + 1, day: maxDate.getDate()};
        this.editMode = (this.route.snapshot.queryParamMap.get('bindingId') ? true : false);
        this.periodicTestBindingId = this.route.snapshot.queryParamMap.get('bindingId');
        if (this.editMode) {
          this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((data) => {
            if (data) {
              this.updateTestInEditMode(data);
            } else {
              this.testDetailsAviabale = false;
            }
          })
        }
      });
    }
  }

  updateTestInEditMode(data) {
    this.testDetailsAviabale = data.length > 0;
    this.periodicTest['classes'] = [];
    if (this.testDetailsAviabale) {
      this.testName = data[0].name;
      this.testDesc = data[0].description;
    }
    for (const test of data) {
      const date = new Date(test.date);
      if (!this.selectedDates.includes(test.date)) {
        this.selectedDates.push(test.date);
        this.datesSelected.push({year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate()});
      }
      if (!this.periodicTest['classes'].includes(test.grade)) {
        this.periodicTest['classes'].push(test.grade);
      }
      const dt = test.date;
      if (!this.existingCoursesData[test.grade]) {
        this.existingCoursesData[test.grade] = {};
      }
      if (!this.existingCoursesData[test.grade][dt]) {
        this.existingCoursesData[test.grade][dt] = [];
      }
      this.existingCoursesData[test.grade][dt].push({
        courseTeacher: test.courseTeacher,
        id: test.id,
        fullMarks: test.fullMarks,
      })
    }
  }

  firstStepSubmit(stepper: MatStepper) {
    if (!this.testName) {
      this.toastr.error(`Please enter name`, 'Error', { closeButton: true });
    }
     if (this.selectedDates.length > 0) {
       const classes = this.periodicTest['classes'];
       this.periodicTest = {
         name: this.testName,
         description: this.testDesc,
         dates: this.selectedDates,
         classes,
       };
       stepper.next();
     } else {
       this.toastr.error(`Please select atleast one date`, 'Error', { closeButton: true });
       return;
     }
  }

  secondStepSubmit(stepper: MatStepper) {
    if (!this.periodicTest['classes'] || this.periodicTest['classes'].length === 0) {
      this.toastr.error(`Please select atleast one grade`, 'Error', { closeButton: true });
      return;
    } else {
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

  checkForExisitingClasses(className) {
    // if (this.existingCoursesData[])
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
        periodicTestBindingId: this.periodicTestBindingId,
        existingCoursesData: this.existingCoursesData[grade],
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (!this.finalPeriodicTestData[grade]) {
          this.finalPeriodicTestData[grade] = {};
        }
        this.finalPeriodicTestData[grade]['data'] = result.data;
        this.finalPeriodicTestData[grade]['deleteTestIds'] = result.deleteTestIds;
      }
    });
  }

  saveAllData() {
    //@TODO add delete functionality
    const data = [];
    for (const grade of Object.keys(this.finalPeriodicTestData)) {
      if (this.finalPeriodicTestData[grade]['data']) {
        data.push(...this.finalPeriodicTestData[grade]['data']);
      }
    }
    this.settingsService.createPeriodicTests(this.schoolInfoId, data).subscribe((res) => {
      // this.updateTestInEditMode(res);
      this.goToAllTests();
      this.toastr.success('Periodic test saved', 'Success', { closeButton: true });
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    })
  }

  goToAllTests() {
    this.router.navigate(['/proxy/periodic-tests/list'], {queryParams : {edit: false}});
  }

  updateSchoolClassList(data) {
    this.classesNames = [];
    data.forEach(element => {
      if (!this.classesNames.includes(element.grade)) {
        this.classesNames.push(element.grade);
      }
    });
    console.log(this.classesNames);
  };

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
  periodicTestBindingId;
  /***This is date: [{courseTeacher: courseTeacher, id: testId, fullMarks: num}]***/
  existingCoursesData;
  deleteTestIds = [];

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
    this.periodicTestBindingId = this.data.periodicTestBindingId;
    this.existingCoursesData = this.data.existingCoursesData;
    this.schoolInfoId = this.data.schoolInfoId;
    this.dates = this.data.dates;

    this.dates.sort((a,b) => {return new Date(a).getTime() - new Date(b).getTime()});
    this.dates.map((date) => {
      if (!this.existingCoursesData || !this.existingCoursesData[date]) {
        this.periodicSlots[date] = {courseTeacherIds: [null], fullMarks: [null], testIds: [null]}
      } else {
        this.periodicSlots[date] = {};
        const courseTeacherIds = [];
        const fullMarks = [];
        const testIds = [];
        for (const data of this.existingCoursesData[date]) {
          courseTeacherIds.push(data.courseTeacher.id);
          fullMarks.push(data.fullMarks);
          testIds.push(data.id);
        }
        this.periodicSlots[date] = {courseTeacherIds: courseTeacherIds, fullMarks: fullMarks, testIds: testIds}
      }
    })

    this.standardService.getACourseUniqueActiveCoursTeachersByGradeAndSchoolInfoId(this.schoolInfoId, this.selectedGrade).subscribe((data) => {
      this.courseTeachersForGrade = data;
    })
  }

  courseChanged(date, idIndex) {
    this.periodicSlots[date]['fullMarks'][idIndex] = 50;
  }

  deleteCourseForDate(date, index) {
    if (this.periodicSlots[date]['courseTeacherIds'].length > 1) {
      this.periodicSlots[date]['courseTeacherIds'].splice(index, 1);
      this.periodicSlots[date]['fullMarks'].splice(index, 1);
    } else {
      this.periodicSlots[date]['courseTeacherIds'] = [null];
      this.periodicSlots[date]['fullMarks'] = [null];
    }
    /***This means it already exisiting course in this test***/
    if (this.periodicSlots[date]['testIds'][index]) {
      this.deleteTestIds.push(this.periodicSlots[date]['testIds'][index]);
    }
    this.periodicSlots[date]['testIds'][index] = null;
  }

  addCourseDropDownForDate(date) {
    this.periodicSlots[date]['courseTeacherIds'].push(null);
    this.periodicSlots[date]['fullMarks'].push(null);
    this.periodicSlots[date]['testIds'].push(null);
  }

  saveSlotCourses() {
    const data = this.getDataForPeriodicTests();
    if (data.length > 0) {
      this.dialogRef.close({data: data, deleteTestIds: this.deleteTestIds});
    } else {
      this.toastr.error(`Please add atleast one course`, 'Error', { closeButton: true });
    }
  }

  getDataForPeriodicTests() {
    const data = [];
    const basicData = {
      "name": this.testName,
      "description": this.testDec ? this.testDec.trim() : '',
      "type": "PERIODIC_TEST",
      "grade": this.selectedGrade,
      "schoolInfoId": parseInt(this.schoolInfoId),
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
              date: date,
              "courseTeacher": {
                "id": courseTeacherIds[i]
              },
              bindingId: this.periodicTestBindingId,
            }
            /***This means it already exisiting course in this test***/
            if (this.periodicSlots[date]['testIds'][i]) {
              for (const existingCourseData of this.existingCoursesData[date]) {
                if (this.periodicSlots[date]['testIds'][i] === existingCourseData.id) {
                  /**Means course is changed here***/
                  obj['id'] = existingCourseData.id;
                  break;
                }
              }
            }
            data.push(obj);
          }
        }
      }
    }
    console.log(data);
    return data;
  }

  isDateAfterToday(date) {
    return new Date(moment().format('YYYY-MM-DD')).getTime() <= new Date(date).getTime();
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
