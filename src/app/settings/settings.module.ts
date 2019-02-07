import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {WitcurveManagerSharedModule} from '../shared';
import {ReactiveFormsModule} from '@angular/forms';
import {MaterialModule} from '../material.module';
import { PayrollCycleComponent } from './payroll-cycle/payroll-cycle.component';
import { MarkHolidaysComponent } from './mark-holidays/mark-holidays.component';
import { DefineGradesComponent } from './define-grades/define-grades.component';
import {RouterModule} from '@angular/router';
import {SETTINGS} from './settings.route';

@NgModule({
  declarations: [PayrollCycleComponent, MarkHolidaysComponent, DefineGradesComponent],
  imports: [
    WitcurveManagerSharedModule,
    ReactiveFormsModule,
    MaterialModule,
    CommonModule,
    RouterModule.forChild([...SETTINGS]),
  ]
})
export class WitcurveSettingsModule { }
