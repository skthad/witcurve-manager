import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {WitcurveManagerSharedModule} from '../shared';
import {ReactiveFormsModule} from '@angular/forms';
import {MaterialModule} from '../material.module';
import {PayrollCycleComponent} from './payroll-cycle/payroll-cycle.component';
import {MarkHolidaysComponent} from './mark-holidays/mark-holidays.component';
import {DefineGradesComponent} from './define-grades/define-grades.component';
import {RouterModule} from '@angular/router';
import {SETTINGS} from './settings.route';
import {NgxDaterangepickerMd} from 'ngx-daterangepicker-material';
import {PayrollService} from '../_service/payroll.service';
import {SettingsService} from '../_service/settings.service';
import {GeneralComponent} from './general/general.component';
import {NotificationsComponent} from './notifications/notifications.component';
import {AccountSettingsComponent} from './account-settings/account-settings.component';
import { AttendanceDetailsComponent } from './account-settings/attendance-details/attendance-details.component';
import {ReportCardComponent} from './report-card/report-card.component';
import {ExamReportCardSettingsComponent} from './report-card/exam-report-card-settings/exam-report-card-settings.component';
import {PeriodicTestReportCardSettingsComponent} from './report-card/periodic-test-report-card-settings/periodic-test-report-card-settings.component';
import {ExamReportCardSettingsDialogComponent} from './report-card/exam-report-card-settings/exam-report-card-settings-dialog.component';
import {PeriodicTestReportCardSettingsDialogComponent} from './report-card/periodic-test-report-card-settings/periodic-test-report-card-settings-dialog.component';
import {ColorPickerModule} from 'ngx-color-picker';
import {
  SettingsPreviewReportCardDialogComponent,
  StyleInnerHtmlPipe
} from './report-card/settings-preview-report-card-dialog/settings-preview-report-card-dialog.component';

@NgModule({
  declarations: [
    PayrollCycleComponent,
    MarkHolidaysComponent,
    DefineGradesComponent,
    GeneralComponent,
    NotificationsComponent,
    AccountSettingsComponent,
    AttendanceDetailsComponent,
    ReportCardComponent,
    ExamReportCardSettingsComponent,
    PeriodicTestReportCardSettingsComponent,
    ExamReportCardSettingsDialogComponent,
    PeriodicTestReportCardSettingsDialogComponent,
    SettingsPreviewReportCardDialogComponent,
    StyleInnerHtmlPipe,
  ],
  imports: [
    WitcurveManagerSharedModule,
    ReactiveFormsModule,
    MaterialModule,
    CommonModule,
    NgxDaterangepickerMd.forRoot(),
    RouterModule.forChild([...SETTINGS]),
    ColorPickerModule,
  ],
  entryComponents: [AttendanceDetailsComponent, ExamReportCardSettingsDialogComponent, PeriodicTestReportCardSettingsDialogComponent,
    SettingsPreviewReportCardDialogComponent],
  providers: [PayrollService, SettingsService]
})
export class WitcurveSettingsModule {
}
