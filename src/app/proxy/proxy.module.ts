import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {DiaryComponent} from '../proxy/diary/diary.component';
import { PROXY_ROUTES } from './proxy.route';
import { TestsComponent } from './tests/tests.component';
import { AttendanceComponent } from './attendance/attendance.component';
import { AssignmentComponent } from './assignment/assignment.component';
import { NoticeComponent } from './notice/notice.component';
import { PostNoticeComponent } from './notice/post-notice/post-notice.component';
import { CreateTestComponent } from './tests/create-test/create-test.component';
import { ListTestsComponent } from './tests/list-tests/list-tests.component';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...PROXY_ROUTES]),
    MaterialModule,
  ],
  declarations: [
    DiaryComponent,
    TestsComponent,
    NoticeComponent,
    PostNoticeComponent,
    AttendanceComponent,
    AssignmentComponent,
    ListTestsComponent,
    CreateTestComponent,
  ],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveManagerProxyModule {}
