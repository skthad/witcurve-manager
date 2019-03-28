import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {DiaryComponent} from '../proxy/diary/diary.component';
import { PROXY_ROUTES } from './proxy.route';
import { TestsComponent } from './tests/tests.component';
import { AttendanceComponent } from './attendance/attendance.component';
import { AssignmentComponent } from './assignment/assignment.component';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...PROXY_ROUTES]),
    MaterialModule,
  ],
  declarations: [
    DiaryComponent,
    TestsComponent,
    AttendanceComponent,
    AssignmentComponent,
  ],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveManagerProxyModule {}
