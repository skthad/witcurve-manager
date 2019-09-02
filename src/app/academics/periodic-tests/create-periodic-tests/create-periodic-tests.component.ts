import { Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {AuthenticationService} from '../../../_service/auth.service';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef, MatStepper } from '@angular/material';
import { FormGroup } from '@angular/forms';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { GlobalConstantsService } from '../../../_service/global-constants.service';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';
import { StandardService } from '../../../_service/standard.service';
import { SettingsService } from '../../../_service/settings.service';
import { GlobalService } from '../../../_service/global.service';
import {Subscription} from 'rxjs';

@Component({
  selector: 'app-create-periodic-tests',
  templateUrl: './create-periodic-tests.component.html',
  styleUrls: ['create-periodic-tests.scss'],
})
export class CreatePeriodicTestsComponent implements OnInit, OnDestroy {
  userContext: any;
  secondFormGroup: FormGroup;
  schoolInfoId;

  testName: any;
  testDesc: any;
  baseClassList = ['NURSERY', 'LKG', 'UKG', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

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
  periodicTestBindingId;

  editMode = false;
  isView = false;
  testDetailsAviabale = false;
  /***This wil be updated for edit mode tests***/
  /***grade: {date: [{courseTeacher: courseTeacher, id: id, fullMarks: num}]}*/
  existingCoursesData = {};

  /***This is used in edit mode, when a existing class is unselected***/
  deletedIdsBasedOnClassOrDateUnSelected = [];
  existingTestDates = [];

  finalPeriodicTestData = {};

  subscriptionList: Subscription[] = [];

  isTeachingStaff = false;

  /***This is used when un checking all the existing classes, then atleast one new class has to be selected***/
  newClassListForDeletingExistingAllClasses = [];
  deletingAllexistingGrades = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authenticationService: AuthenticationService,
    private toastr: ToastrService,
    private globalConstantService: GlobalConstantsService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    private dialog: MatDialog,
    private confirmPopupService: ConfirmPopupService) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      const maxDate = new Date(this.userContext.currentSessionEndDate);
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      this.isView = this.route.snapshot.queryParamMap.get('isView') === 'true';
      if (!this.isTeachingStaff || this.isView) {
        this.globalService.getStandardListForSchoolInfo().subscribe((res) => {
          this.updateSchoolClassList(res);
          this.classesIdWithNames = this.globalConstantService.getClassWithNames();
          this.maxDate = {year: maxDate.getFullYear(), month: maxDate.getMonth() + 1, day: maxDate.getDate()};
          this.editMode = !!this.route.snapshot.queryParamMap.get('bindingId');
          this.periodicTestBindingId = this.route.snapshot.queryParamMap.get('bindingId');
          /***This popup is shown only in edit mode***/
          this.subscriptionList.push(
            this.confirmPopupService.confirmDelete.subscribe((d) => {
              if (d.type === 'class') {
                this.confirmRemoveClass(d.grade, d.finalData);
              } else if (d.type === 'date') {
                this.confirmRemoveDate(d.date);
              }
            }),
          );
          this.subscriptionList.push(
            this.confirmPopupService.confirmCancel.subscribe((d) => {
              if (d.type === 'class') {
                this.confirmCancelRemoveClass(d.grade);
              } else if (d.type === 'date') {
                this.confirmCancelRemoveDate(d.date);
              }
            }),
          );
          if (this.editMode) {
            this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((data) => {
              if (data) {
                this.existingTestDates = [];
                this.deletedIdsBasedOnClassOrDateUnSelected = [];
                this.updateTestInEditMode(data);
                this.isView = this.isView ? this.isView : !this.isTestLastDateAfterToday(this.existingTestDates);
              } else {
                this.testDetailsAviabale = false;
              }
            });
          }
        });
      } else {
        this.toastr.error(`No Access to create/edit periodic test`, 'Error', { closeButton: true });
        this.goToAllTests();
      }
    }
  }

  updateTestInEditMode(data) {
    this.existingCoursesData = {};
    this.finalPeriodicTestData = {};
    this.existingTestDates = [];
    this.selectedDates = [];
    this.datesSelected = [];
    this.deletingAllexistingGrades = false;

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
      if (!this.existingTestDates.includes(test.date)) {
        this.existingTestDates.push(test.date);
      }
      if (!this.periodicTest['classes'].includes(test.grade)) {
        this.periodicTest['classes'].push(test.grade);
      }
      const dt = test.date;
      if (!this.existingCoursesData[test.grade]) {
        this.existingCoursesData[test.grade] = {};
        this.finalPeriodicTestData[test.grade] = {
          data: [],
        };
      }
      if (!this.existingCoursesData[test.grade][dt]) {
        this.existingCoursesData[test.grade][dt] = [];
        this.finalPeriodicTestData[test.grade][dt] = [];
      }
      const obj = {
        courseTeacher: test.courseTeacher,
        id: test.id,
        fullMarks: test.fullMarks,
      };
      this.existingCoursesData[test.grade][dt].push(obj);
      this.finalPeriodicTestData[test.grade][dt].push(obj);
      this.finalPeriodicTestData[test.grade]['data'].push({
        ...test,
      });
    }
  }

  firstStepSubmit(stepper: MatStepper) {
    if (!this.testName) {
      this.toastr.error(`Please enter name`, 'Error', { closeButton: true });
      return;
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
      this.saveGradesDataForPeriodicTest(stepper, true);
    }
  }

  getSelectedClasses() {
    const selectedClasses = [];
    if (this.periodicTest['classes']) {
      for (const grade of this.baseClassList) {
        if (this.periodicTest['classes'].includes(grade) && !selectedClasses.includes(grade)) {
          selectedClasses.push(grade);
        }
      }
    }
    return selectedClasses;
  }

  getFinalDataForSecondStepSubmit() {
    if (!this.testName) {
      this.toastr.error(`Please enter name`, 'Error', { closeButton: true });
      return;
    }
    if (this.selectedDates.length === 0) {
      this.toastr.error(`Please select atleast one date`, 'Error', { closeButton: true });
      return;
    }
    if (this.periodicTest['classes'].length === 0) {
      this.toastr.error(`Please select atleast one grade`, 'Error', { closeButton: true });
      return;
    }
    const existingGrades = Object.keys(this.finalPeriodicTestData);
    /***Contains grade+date***/
    const alreadyAddedGradeAndDates = [];
    const basicData = {
      'name': this.testName,
      'description': this.testDesc,
      'type': 'PERIODIC_TEST',
      'schoolInfoId': parseInt(this.schoolInfoId),
    };
    const finalUpdatedData = [];
    const finalCreatedData = [];
    let isNewData = false;
    let bindingId = this.periodicTestBindingId;
    if (existingGrades && existingGrades.length > 0 && this.finalPeriodicTestData[existingGrades[0]]['data']
      && this.finalPeriodicTestData[existingGrades[0]]['data'].length > 0) {
      bindingId = this.finalPeriodicTestData[existingGrades[0]]['data'][0].bindingId;
      if (this.testName !== this.finalPeriodicTestData[existingGrades[0]]['data'][0].name) {
        isNewData = true;
      }
      if (this.testDesc !== this.finalPeriodicTestData[existingGrades[0]]['data'][0].description) {
        isNewData = true;
      }
      if (isNewData) {
        for (const grade of existingGrades) {
          if (this.finalPeriodicTestData[grade]['data']) {
            for (const d of this.finalPeriodicTestData[grade]['data']) {
              d.name = this.testName;
              d.description = this.testDesc;
            }
          }
        }
      }
    } else if (existingGrades && existingGrades.length === 0) {
      /***Generating  bindingId while creating a new periodic test*/
      bindingId = this.globalService.generateRandomNumber();
      this.periodicTestBindingId = bindingId;
    }

    /***If a new grade is selected ***/
    for (const grade of this.periodicTest['classes']) {
      if (!existingGrades.includes(grade)) {
        /***Here new grade is selected, so adding that into final data***/
        isNewData = true;
        for (const date of this.selectedDates) {
          finalCreatedData.push({
            ...basicData,
            grade: grade,
            date: date,
            bindingId,
          });
          if (!alreadyAddedGradeAndDates.includes(grade + date)) {
            alreadyAddedGradeAndDates.push(grade + date);
          }
        }
      } else {
        /***this grade is existing, so adding that into final data***/
        finalUpdatedData.push(...this.finalPeriodicTestData[grade]['data']);
      }
    }

    /***If a new date is selected ***/
    for (const date of this.selectedDates) {
      if (!this.existingTestDates.includes(date)) {
        /***New date is selected so adding it, but we don't have else case because we already added it in grades above***/
        for (const grade of this.periodicTest['classes']) {
          if (!alreadyAddedGradeAndDates.includes(grade + date)) {
            isNewData = true;
            finalCreatedData.push({
              ...basicData,
              grade: grade,
              date: date,
              bindingId,
            });
            alreadyAddedGradeAndDates.push(grade + date);
          }
        }
      }
    }
    return {finalData: {finalCreatedData, finalUpdatedData}, isNewData};
  }

  saveGradesDataForPeriodicTest( stepper: MatStepper, nextStep = false) {
    const obj = this.getFinalDataForSecondStepSubmit();
    this.editMode = true;
    if (obj.isNewData) {
      this.settingsService.createPeriodicTests(this.schoolInfoId, obj.finalData.finalCreatedData).subscribe((res1) => {
        // @ts-ignore
        const completeData = res1.concat(obj.finalData.finalUpdatedData);
        this.settingsService.updatePeriodicTests(this.schoolInfoId, completeData).subscribe((res) => {
          if (nextStep) {
            stepper.next();
          }
          this.updateTestInEditMode(res);
          this.toastr.success('Periodic test saved', 'Success', { closeButton: true });
        });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
        this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((data) => {
          this.updateTestInEditMode(data);
        });
      });
    } else {
      if (nextStep) {
        stepper.next();
      }
    }
  }

  classesSelected(grade) {
    if (!this.periodicTest['classes']) {
      this.periodicTest['classes'] = [grade];
    } else {
      if (this.periodicTest['classes'].includes(grade)) {
        if (this.existingCoursesData[grade]) {
          this.showExistingClassesDeletePopup(grade);
        } else {
          const i = this.periodicTest['classes'].indexOf(grade);
          this.periodicTest['classes'].splice(i, 1);
        }
      } else {
        this.periodicTest['classes'].push(grade);
      }
    }
  }

  showExistingClassesDeletePopup(grade) {
    const existingGrades = Object.keys(this.existingCoursesData);
    if (existingGrades.length === 1) {
      this.deletingAllexistingGrades = true;
    }
    if (!(existingGrades.length === 1 && this.periodicTest['classes'].length === 1)) {
      let finalData = [];
      if (this.deletingAllexistingGrades) {
        finalData = this.getFinalDataForSecondStepSubmit().finalData.finalCreatedData;
      }
      /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
      this.confirmPopupService.showPopup.emit({data: {grade: grade, type: 'class', finalData: finalData},
        completeMessage: `Removing class ${grade} will delete all the existing future tests for this grade. Do you want to continue?`,
        popUpHeader: 'Are you sure?'});
    } else {
      /****hideConfirmBtn will hide the yes btn****/
      this.confirmPopupService.showPopup.emit({data: {grade: grade, type: 'class', hideConfirmBtn: true},
        completeMessage: `At-least one grade has to be selected. Please select another grade to remove ${grade}`,
        popUpHeader: 'Select a grade'});
    }
  }

  confirmCancelRemoveClass(grade) {
    if (!this.periodicTest['classes'].includes(grade)) {
      this.periodicTest['classes'].push(grade);
    }
  }

  confirmRemoveClass(grade, finalData) {
    if (this.periodicTest['classes'].includes(grade)) {
      const i = this.periodicTest['classes'].indexOf(grade);
      this.periodicTest['classes'].splice(i, 1);
    }

    /***Removing all the test ids for this class***/
    if (this.existingCoursesData[grade]) {
      for (const dt of Object.keys(this.existingCoursesData[grade])) {
        if (this.globalService.isDateAfterToday(dt)) {
          const tests = this.existingCoursesData[grade][dt];
          for (const test of tests) {
            if (!this.deletedIdsBasedOnClassOrDateUnSelected.includes(test.id)) {
              this.deletedIdsBasedOnClassOrDateUnSelected.push(test.id);
            }
          }
        }
      }
    }

    /***If last existing class is removed then we have to save at least one other class into this periodic test,
     * or else this periodic test will be deleted*/
    if (this.deletingAllexistingGrades) {
      this.settingsService.createPeriodicTests(this.schoolInfoId, finalData).subscribe((res) => {
        this.deletePeriodicTests(this.deletedIdsBasedOnClassOrDateUnSelected).subscribe(() => {
          this.toastr.success(`Deleted future tests for grade ${grade}`, 'Success', { closeButton: true });
          this.deletingAllexistingGrades = false;
          delete this.existingCoursesData[grade];
          delete this.finalPeriodicTestData[grade];
          this.deletedIdsBasedOnClassOrDateUnSelected = [];
          this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((data) => {
            this.updateTestInEditMode(data);
          });
        }, err => {
          this.toastr.error(err, 'Error', { closeButton: true });
        });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
        this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((data) => {
          this.updateTestInEditMode(data);
        });
      });
    } else {
      this.deletePeriodicTests(this.deletedIdsBasedOnClassOrDateUnSelected).subscribe((data) => {
        this.toastr.success(`Deleted future tests for grade ${grade}`, 'Success', { closeButton: true });
        delete this.existingCoursesData[grade];
        delete this.finalPeriodicTestData[grade];
        this.deletedIdsBasedOnClassOrDateUnSelected = [];
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

  change(value) {
    this.selectedDates = [];
    this.datesSelected = value;
    for (const day of this.datesSelected) {
      this.selectedDates.push(day.year + '-' + (parseInt(day.month) < 10 ? '0' + parseInt(day.month) : parseInt(day.month)) + '-' +
        (parseInt(day.day) < 10 ? '0' + parseInt(day.day) : parseInt(day.day)));
    }

    if (this.editMode) {
      this.checkForExisitingDatesInEditMode();
    } else {
      this.selectedDates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    }
  }

  removeSelectedData(date) {
    const dateValues = [];
    const year = new Date(date).getFullYear();
    const month = new Date(date).getMonth() + 1;
    const day = new Date(date).getDate();
    for (const d of this.datesSelected) {
      if (d.year !== year || d.month !== month || d.day !== day) {
        dateValues.push(d);
      }
    }
    this.change(dateValues);
  }

  /***In edit mode, if existing date is unselected we have to show the popup*/
  checkForExisitingDatesInEditMode() {
    for (const date of this.existingTestDates) {
      /***Means this date is just unchecked***/
      if (!this.selectedDates.includes(date)) {
        this.showExistingDatesDeletePopup(date);
        break;
      }
    }
  }

  showExistingDatesDeletePopup(date) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: {date: date, type: 'date'},
      completeMessage: `This will delete tests on ${moment(date).format('MMM Do, YYYY')} for all grades. Do you want to continue?`,
      popUpHeader: 'Are you sure?'});

  }

  confirmCancelRemoveDate(dt) {
    const date = new Date(dt);
    this.datesSelected.push({year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate()});
    this.selectedDates.push(dt);
    this.selectedDates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
  }

  confirmRemoveDate(date) {
    const existingCoursesObj = this.globalService.copyObj(this.existingCoursesData);
    const finalPeriodicTestDataObj = this.globalService.copyObj(this.finalPeriodicTestData);

    /***Removing all the test ids for this date in all the grades***/
    for (const grade of Object.keys(this.existingCoursesData)) {
      if (this.existingCoursesData[grade][date]) {
        delete existingCoursesObj[grade][date];
        const tests = this.existingCoursesData[grade][date];
        for (const test of tests) {
          if (!this.deletedIdsBasedOnClassOrDateUnSelected.includes(test.id)) {
            this.deletedIdsBasedOnClassOrDateUnSelected.push(test.id);
          }
        }
      }
    }

    this.deletePeriodicTests(this.deletedIdsBasedOnClassOrDateUnSelected).subscribe((data) => {
      this.toastr.success(`Deleted tests on ${moment(date).format('MMM Do, YYYY')}`, 'Success', { closeButton: true });
      for (const grade of Object.keys(this.finalPeriodicTestData)) {
        if (this.finalPeriodicTestData[grade]['data']) {
          const tests = this.finalPeriodicTestData[grade]['data'];
          const indexs = [];
          let index = 0;
          /***Getting all the indexes in a grade which has same date as selected date to delete those from finalPeriodicTestData***/
          for (const test of tests) {
            if (test.date === date) {
              indexs.push(index);
            }
            index++;
          }
          for (let k = indexs.length - 1; k >= 0; k--) {
            finalPeriodicTestDataObj[grade]['data'].splice(indexs[k], 1);
          }
        }
        delete finalPeriodicTestDataObj[grade][date];
      }
      this.existingCoursesData = existingCoursesObj;
      this.finalPeriodicTestData = finalPeriodicTestDataObj;

      /***Deleting this date from existing dates, as he/she clicked confirm to remove the dates***/
      const i = this.existingTestDates.indexOf(date);
      this.existingTestDates.splice(i, 1);
      this.deletedIdsBasedOnClassOrDateUnSelected = [];
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  deletePeriodicTests(ids) {
    return this.settingsService.deletePeriodicEventTests(ids);
  }

  selectCourseSlots(grade) {
    const dialogRef = this.dialog.open(TestCourseAllocationDialogComponent, {
      disableClose: true,
      width: '800px',
      data: {
        selectedGrade: grade,
        schoolInfoId: this.schoolInfoId,
        dates: this.selectedDates,
        testName: this.testName,
        testDec: this.testDesc,
        periodicTestBindingId: this.periodicTestBindingId,
        existingCoursesData: this.existingCoursesData[grade],
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (!this.finalPeriodicTestData[grade]) {
          this.finalPeriodicTestData[grade] = {};
        }
        this.finalPeriodicTestData[grade] = {
          data: result.data,
          ...result.dataWithDates,
        };
        this.finalPeriodicTestData[grade]['deleteTestIds'] = result.deleteTestIds;
        this.saveAllData();
      }
    });
  }

  saveAllData() {
    const data = [];
    const deleteIds = [];
    for (const grade of Object.keys(this.finalPeriodicTestData)) {
      if (this.finalPeriodicTestData[grade]['data']) {
        data.push(...this.finalPeriodicTestData[grade]['data']);
        if (this.finalPeriodicTestData[grade]['deleteTestIds'] && this.finalPeriodicTestData[grade]['deleteTestIds'].length > 0) {
          deleteIds.push(...this.finalPeriodicTestData[grade]['deleteTestIds']);
        }
      }
    }

    /***Which means a exsiting class is unselected, so removing those ids***/
    deleteIds.push(...this.deletedIdsBasedOnClassOrDateUnSelected);

    if (deleteIds.length > 0) {
      this.settingsService.deletePeriodicEventTests(deleteIds).subscribe((res1) => {
        this.updatePeriodicTests(data);
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
        this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((res2) => {
          this.updateTestInEditMode(res2);
        });
      });
    } else {
      this.updatePeriodicTests(data);
    }
  }

  updatePeriodicTests(data) {
    const updatedData = [];
    const createdData = [];
    for (const d of data) {
      if (d.id) {
        updatedData.push(d);
      } else {
        createdData.push(d);
      }
    }
    this.settingsService.createPeriodicTests(this.schoolInfoId, createdData).subscribe((res1) => {
      // @ts-ignore
      const completeData = res1.concat(updatedData);
      this.settingsService.updatePeriodicTests(this.schoolInfoId, completeData).subscribe((res) => {
        this.updateTestInEditMode(res);
        this.toastr.success('Periodic test saved', 'Success', { closeButton: true });
      });
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
      this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((res2) => {
        this.updateTestInEditMode(res2);
      });
    });
  }

  goToAllTests() {
    this.router.navigate(['/academics/periodic-tests/list'], {queryParams : {edit: false}});
  }

  updateSchoolClassList(data) {
    this.classesNames = [];
    data.forEach(element => {
      if (!this.classesNames.includes(element.grade)) {
        this.classesNames.push(element.grade);
      }
    });
  }

  isTestLastDateAfterToday(dates) {
    dates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    return dates && dates.length > 0 ? new Date().getTime() < new Date(dates[dates.length - 1]).getTime() : false;
  }

  isDateAfterToday(date) {
    return new Date(moment().format('YYYY-MM-DD')).getTime() <= new Date(date).getTime();
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }

}

@Component({
  selector: 'test-course-allocation-dialog',
  templateUrl: 'test-course-allocation-dialog.html',
})
export class TestCourseAllocationDialogComponent implements OnInit {
  selectedGrade;
  testName;
  testDec;
  schoolInfoId;
  dates;
  courseTeachersForGrade;
  courseTeachersIdsWithCourse = {};
  periodicSlots = {};
  moment = moment;
  periodicTestBindingId;
  /***This is date: [{courseTeacher: courseTeacher, id: testId, fullMarks: num}]***/
  existingCoursesData;
  deleteTestIds = [];
  classesIdWithNames = {};

  constructor(
    public dialogRef: MatDialogRef<TestCourseAllocationDialogComponent>,
    private toastr: ToastrService,
    private standardService: StandardService,
    private globalConstantService: GlobalConstantsService,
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
    this.classesIdWithNames = this.globalConstantService.getClassWithNames();

    this.dates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    this.dates.map((date) => {
      if (!this.existingCoursesData || !this.existingCoursesData[date]) {
        /***Means a new one***/
        this.periodicSlots[date] = {courseTeacherIds: [null], fullMarks: [null], testIds: [null]};
      } else {
        this.periodicSlots[date] = {};
        const courseTeacherIds = [];
        const fullMarks = [];
        const testIds = [];
        for (const data of this.existingCoursesData[date]) {
          /***Means course doesnot exist for this date, but testId is there***/
          if (data.courseTeacher) {
            courseTeacherIds.push(data.courseTeacher.id);
          } else {
            courseTeacherIds.push(null);
          }
          fullMarks.push(data.fullMarks);
          testIds.push(data.id);
        }
        this.periodicSlots[date] = {courseTeacherIds: courseTeacherIds, fullMarks: fullMarks, testIds: testIds};
      }
    });

    this.courseTeachersIdsWithCourse = {};
    this.standardService.getACourseUniqueActiveCoursTeachersByGradeAndSchoolInfoId(this.schoolInfoId, this.selectedGrade)
      .subscribe((data) => {
      this.courseTeachersForGrade = data;
      for (const courseTeacher of data) {
        this.courseTeachersIdsWithCourse[courseTeacher.id] = courseTeacher.course;
      }
    });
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
    /***This means it already existing course in this test***/
    /***added index because, if no course is selected, then that testId should be sent to backend without courseTeacherId***/
    if (index > 0 && this.periodicSlots[date]['testIds'][index]) {
      this.deleteTestIds.push(this.periodicSlots[date]['testIds'][index]);
      this.periodicSlots[date]['testIds'].splice(index, 1);
    } else if (index === 0) {
      let anotherTestIdExist = false;
      for (let i = 0; i < this.periodicSlots[date]['testIds'].length; i++) {
        /***Means there are others test with courseTeacherId on the sae date, so we can delete the first one***/
        if (i > 0 && this.periodicSlots[date]['testIds'][i]) {
          anotherTestIdExist = true;
          this.deleteTestIds.push(this.periodicSlots[date]['testIds'][index]);
          this.periodicSlots[date]['testIds'].splice(index, 1);
          break;
        }
      }
      /***Means every other courses(if selected) doesnot have testId(means newly added)***/
      if (!anotherTestIdExist) {
        /***Means here more than one course is selected, but first one is deleted, so have to set testId to secondCourse***/
        if (this.periodicSlots[date]['testIds'] > 1) {
          /****Index + 1 is important below, as we want to delete the 2nd elem in testIds array bcz 1st
           * elem contains the existing testId***/
          this.periodicSlots[date]['testIds'].splice(index + 1, 1);
        }
      }
    }
  }

  addCourseDropDownForDate(date) {
    this.periodicSlots[date]['courseTeacherIds'].push(null);
    this.periodicSlots[date]['fullMarks'].push(null);
    this.periodicSlots[date]['testIds'].push(null);
  }

  saveSlotCourses() {
    const res = this.getDataForPeriodicTests();
    if (res.data.length > 0) {
      this.dialogRef.close({
        data: res.data,
        dataWithDates: res.datesData,
        deleteTestIds: this.deleteTestIds,
      });
    } else {
      this.toastr.error(`Please add at-least one course`, 'Error', { closeButton: true });
    }
  }

  getDataForPeriodicTests() {
    const data = [];
    const datesData = {};
    const basicData = {
      'name': this.testName,
      'description': this.testDec ? this.testDec.trim() : '',
      'type': 'PERIODIC_TEST',
      'grade': this.selectedGrade,
      'schoolInfoId': parseInt(this.schoolInfoId),
    };
    for (const date of Object.keys(this.periodicSlots)) {
      if (!datesData[date]) {
        datesData[date] = [];
      }
      const courseTeacherIds = this.periodicSlots[date]['courseTeacherIds'];
      /***courseTeacherIds.length number of courses selected for this date****/
      if (courseTeacherIds.length > 0 && courseTeacherIds[0]) {
        for (let i = 0; i < courseTeacherIds.length; i++) {
          if (courseTeacherIds[i]) {
            const obj = {
              ...basicData,
              'fullMarks': this.periodicSlots[date]['fullMarks'][i],
              date: date,
              'courseTeacher': {
                'id': courseTeacherIds[i]
              },
              bindingId: this.periodicTestBindingId,
            };
            /***This means it already existing course in this test***/
            if (this.periodicSlots[date]['testIds'][i]) {
              // for (const existingCourseData of this.existingCoursesData[date]) {
              //   if (this.periodicSlots[date]['testIds'][i] === existingCourseData.id) {
                  /**Means course is changed here***/
                  // obj['id'] = existingCourseData.id;
                  obj['id'] = this.periodicSlots[date]['testIds'][i];
                  // break;
                // }
              // }
            }
            data.push(obj);
            obj['courseTeacher']['course'] = this.courseTeachersIdsWithCourse[obj['courseTeacher'].id];
            datesData[date].push(obj);
          }
        }
      } else {
        /***Means no course is selected for this date, so add existing data(testId) without courseTeacherId***/
        const obj = {
          ...basicData,
          date: date,
          bindingId: this.periodicTestBindingId,
          id: this.periodicSlots[date]['testIds'] ? this.periodicSlots[date]['testIds'][0] : null,
        };
        data.push(obj);
      }
    }
    return {data, datesData};
  }

  isDateAfterToday(date) {
    return new Date(moment().format('YYYY-MM-DD')).getTime() <= new Date(date).getTime();
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
