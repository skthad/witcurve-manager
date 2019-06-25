import { Component, OnInit, ViewChild } from '@angular/core';
import {Router} from "@angular/router";
import {AuthenticationService} from "../../../_service/auth.service";
import { MatStepper } from '@angular/material';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { GlobalConstantsService } from '../../../_service/global-constants.service';

@Component({
  selector: 'app-create-periodic-tests',
  templateUrl: './create-periodic-tests.component.html',
  styleUrls: ['create-periodic-tests.scss'],
})
export class CreatePeriodicTestsComponent implements OnInit {
  userContext: any;
  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;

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
    private globalConstantService: GlobalConstantsService) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      const maxDate = new Date(this.userContext.currentSessionEndDate);
      this.classesNames = this.globalConstantService.getAllClassesWithIds();
      this.classesIdWithNames = this.globalConstantService.getClassWithNames();
      this.maxDate = {year: maxDate.getFullYear(), month: maxDate.getMonth() + 1, day: maxDate.getDate()};
      this.createFirstFormGroup();
    }
  }

  createFirstFormGroup() {
    this.firstFormGroup = this._formBuilder.group({
      testName: [this.testName ? this.testName : '', Validators.required],
      testDesc: [this.testDesc ? this.testDesc : ''],
    });
  }

  firstStepSubmit(stepper: MatStepper) {
    if (this.firstFormGroup.valid) {
     if (this.selectedDates.length > 0) {
       this.periodicTest = {
         name: this.firstFormGroup.controls.testName.value,
         description: this.firstFormGroup.controls.testDesc.value,
         dates: this.selectedDates,
       }
       stepper.next();
     } else {
       this.toastr.error(`Please select atleast one date`, 'Error', { closeButton: true });
       return;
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

  }

  goToAllTests() {
    this.router.navigate(['/proxy/periodic-tests/list'], {queryParams : {edit: false}});
  }

}
