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
import {SettingsService} from '../_service/settings.service';
import { SchoolSettingsComponent } from './school-settings/school-settings.component';
import { SchoolInfoSettingsComponent } from './school-info-settings/school-info-settings.component';
import { InstituteSettingsComponent } from './institute-settings/institute-settings.component';
import { EmailNotificationsComponent } from './email-notifications/email-notifications.component';
import { SmsNotificationsComponent } from './sms-notifications/sms-notifications.component';
import { GeneralComponent } from './general/general.component';

@NgModule({
  declarations: [PayrollCycleComponent, MarkHolidaysComponent, DefineGradesComponent, SchoolSettingsComponent, SchoolInfoSettingsComponent, InstituteSettingsComponent, EmailNotificationsComponent, SmsNotificationsComponent, GeneralComponent],
  imports: [
    WitcurveManagerSharedModule,
    ReactiveFormsModule,
    MaterialModule,
    CommonModule,
    NgxDaterangepickerMd.forRoot(),
    RouterModule.forChild([...SETTINGS]),
  ],
  providers: [PayrollService, SettingsService]
})
export class WitcurveSettingsModule { }
