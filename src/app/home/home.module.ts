import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {HomeComponent} from './home.component';
import {HOME_ROUTES} from './home.route';
import {GoogleChartsModule} from 'angular-google-charts';
import { BirthdayComponent } from './birthday/birthday.component';
import { InboxComponent } from './inbox/inbox.component';
import { MeetingsComponent } from './meetings/meetings.component';
import { LeaveLetterComponent } from './leave-letter/leave-letter.component';
import { AttendanceComponent } from './attendance/attendance.component';
import {UpcomingEventsComponent} from './upcoming-events/upcoming-events.component';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...HOME_ROUTES]),
    MaterialModule,
    GoogleChartsModule,
  ],
  declarations: [
    HomeComponent,
    BirthdayComponent,
    InboxComponent,
    MeetingsComponent,
    LeaveLetterComponent,
    AttendanceComponent,
    UpcomingEventsComponent,
  ],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveManagerHomeModule {
}
