import { NgModule } from '@angular/core';
import { StaffAttendanceComponent } from './staff-attendance/staff-attendance.component';
import {WitcurveManagerSharedModule} from '../shared';
import {MaterialModule} from '../material.module';
import {RouterModule} from '@angular/router';
import {ANALYTICS} from './analytics.route';
import {GoogleChartsModule} from 'angular-google-charts';
import { StudentPerformanceComponent } from './student-performance/student-performance.component';
import { StudentAttendanceComponent } from './student-attendance/student-attendance.component';
import { StaffPerformanceComponent } from './staff-performance/staff-performance.component';

@NgModule({
  declarations: [StaffAttendanceComponent, StudentPerformanceComponent, StudentAttendanceComponent, StaffPerformanceComponent],
  // providers: [S],
  imports: [
    WitcurveManagerSharedModule,
    MaterialModule,
    RouterModule.forChild([...ANALYTICS]),
    GoogleChartsModule.forRoot(),
  ]
})
export class WitcurveAnalyticsModule { }
