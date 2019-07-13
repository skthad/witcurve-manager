import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {DiaryComponent} from '../proxy/diary/diary.component';
import {PROXY_ROUTES} from './proxy.route';
import {TestsComponent} from './tests/tests.component';
import {AttendanceComponent} from './attendance/attendance.component';
import {AssignmentComponent} from './assignment/assignment.component';
import {NoticeComponent} from './notice/notice.component';
import {PostNoticeComponent} from './notice/post-notice/post-notice.component';
import {CreateTestComponent} from './tests/create-test/create-test.component';
import {ListTestsComponent, ViewOrEditTestDialog} from './tests/list-tests/list-tests.component';
import {CreateAssignmentComponent} from './assignment/create-assignment/create-assignment.component';
import {ListAssignmentsComponent, ViewOrEditAssignmentDialog} from './assignment/list-assignments/list-assignments.component';
import {TestAssignmentMarksDialog} from './test-assignment-marks-dialog/test-assignment-marks-dialog';
import { PeriodicTestsComponent } from './periodic-tests/periodic-tests.component';
import { ListPeriodicTestsComponent } from './periodic-tests/list-periodic-tests/list-periodic-tests.component';
import { CreatePeriodicTestsComponent, TestCourseAllocationDialog } from './periodic-tests/create-periodic-tests/create-periodic-tests.component';
import { PeriodicResultsDialog } from './periodic-tests/periodic-results-dialog/periodic-results-dialog';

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
    ListAssignmentsComponent,
    CreateAssignmentComponent,
    TestAssignmentMarksDialog,
    PeriodicTestsComponent,
    ListPeriodicTestsComponent,
    CreatePeriodicTestsComponent,
    TestCourseAllocationDialog,
    PeriodicResultsDialog,
    ViewOrEditTestDialog,
    ViewOrEditAssignmentDialog
  ],
  entryComponents: [TestAssignmentMarksDialog, TestCourseAllocationDialog, PeriodicResultsDialog, ViewOrEditTestDialog,
    ViewOrEditAssignmentDialog],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveManagerProxyModule {
}
