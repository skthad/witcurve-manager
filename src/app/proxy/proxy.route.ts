import {Routes} from '@angular/router';
import {DiaryComponent} from '../proxy/diary/diary.component';
import { TestsComponent } from './tests/tests.component';
import { AttendanceComponent } from './attendance/attendance.component';
import { AssignmentComponent } from './assignment/assignment.component';
import { NoticeComponent } from './notice/notice.component';

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'tests',
    pathMatch: 'full'
  }, {
    path: 'notice',
    component: NoticeComponent,
    data: {
      authorities: [],
      pageTitle: 'add_class_section.title',
      breadcrumb: 'Notice'
    },
  }, {
    path: 'tests',
    component: TestsComponent,
    data: {
      authorities: [],
      breadcrumb: 'Tests'
    }
  }, {
    path: 'diary',
    component: DiaryComponent,
    data: {
      authorities: [],
      breadcrumb: 'Diary Update'
    },
  }, {
    path: 'attendance',
    component: AttendanceComponent,
    data: {
      authorities: [],
      breadcrumb: 'Attendance'
    },
  }, {
    path: 'assignment',
    component: AssignmentComponent,
    data: {
      authorities: [],
      breadcrumb: 'Assignment'
    },
  }
];

export const PROXY_ROUTES: Routes = [
  {
    path: 'proxy',
    data: {
      authorities: [],
      breadcrumb: 'Proxy'
    },
    children: CHILD_ROUTES
  }
];
