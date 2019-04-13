import { NgModule } from '@angular/core';
import { StaffAttendanceComponent } from './staff-attendance/staff-attendance.component';
import {WitcurveManagerSharedModule} from '../shared';
import {MaterialModule} from '../material.module';
import {RouterModule} from '@angular/router';
import {ANALYTICS} from './analytics.route';

@NgModule({
  declarations: [StaffAttendanceComponent],
  // providers: [S],
  imports: [
    WitcurveManagerSharedModule,
    MaterialModule,
    RouterModule.forChild([...ANALYTICS]),
  ]
})
export class WitcurveAnalyticsModule { }
