import {NgModule} from '@angular/core';
import {StaffAttendanceComponent} from './staff-attendance/staff-attendance.component';
import {WitcurveManagerSharedModule} from '../shared';
import {MaterialModule} from '../material.module';
import {RouterModule} from '@angular/router';
import {ANALYTICS} from './analytics.route';
import {GoogleChartsModule} from 'angular-google-charts';
import {StudentAttendanceComponent} from './student-attendance/student-attendance.component';
import {StaffPerformanceComponent} from './staff-performance/staff-performance.component';
import {StudentsPerformanceDashboardComponent} from './student-performance/students-performance-dashboard/students-performance-dashboard.component';
import {ClassStudentsPerformanceComponent} from './student-performance/class-students-performance/class-students-performance.component';

@NgModule({
  declarations: [
    StaffAttendanceComponent,
    StudentAttendanceComponent,
    StaffPerformanceComponent,
    StudentsPerformanceDashboardComponent,
    ClassStudentsPerformanceComponent,
  ],
  // providers: [S],
  imports: [
    WitcurveManagerSharedModule,
    MaterialModule,
    RouterModule.forChild([...ANALYTICS]),
    GoogleChartsModule.forRoot(),
  ]
})
export class WitcurveAnalyticsModule {
}
