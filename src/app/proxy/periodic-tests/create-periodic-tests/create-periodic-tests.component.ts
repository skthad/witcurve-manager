import {Component, OnInit} from "@angular/core";
import {Router} from "@angular/router";
import {AuthenticationService} from "../../../_service/auth.service";
import { MatStepper } from '@angular/material';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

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

  datesSelected = [];
  today = new Date();
  minDate = {year: this.today.getFullYear(), month: this.today.getMonth() + 1, day: this.today.getDate()};
  maxDate;

  constructor(
    private router: Router,
    private authenticationService: AuthenticationService,
    private _formBuilder: FormBuilder) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      const maxDate = new Date(this.userContext.currentSessionEndDate);
      this.maxDate = {year: maxDate.getFullYear(), month: maxDate.getMonth() + 1, day: maxDate.getDate()};
      this.createFirstFormGroup();
    }
  }

  stepperChanged($event, stepper: MatStepper) {
    if ($event.previouslySelectedIndex < $event.selectedIndex) {
      if ($event.selectedIndex === 1) {

      } else if ($event.selectedIndex === 2) {

        return;
      } else if ($event.selectedIndex === 3) {
      }
    }
  }

  createFirstFormGroup() {
    this.firstFormGroup = this._formBuilder.group({
      testName: [this.testName ? this.testName : '', Validators.required],
    });
  }

  change(value) {
    this.datesSelected = value;
    console.log(this.datesSelected);
  }

  goToAllTests() {
    this.router.navigate(['/proxy/periodic-tests/list'], {queryParams : {edit: false}});
  }

}
