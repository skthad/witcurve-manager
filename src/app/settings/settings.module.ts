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
import {NgxDaterangepickerMd} from 'ngx-daterangepicker-material';
import {PayrollService} from '../_service/payroll.service';

@NgModule({
  declarations: [PayrollCycleComponent, MarkHolidaysComponent, DefineGradesComponent],
  imports: [
    WitcurveManagerSharedModule,
    ReactiveFormsModule,
    MaterialModule,
    CommonModule,
    NgxDaterangepickerMd.forRoot(),
    RouterModule.forChild([...SETTINGS]),
  ],
  providers: [PayrollService]
})
export class WitcurveSettingsModule { }
