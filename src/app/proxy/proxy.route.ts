import {Routes} from '@angular/router';
import {DiaryComponent} from '../proxy/diary/diary.component';
import {TestsComponent} from './tests/tests.component';
import {AttendanceComponent} from './attendance/attendance.component';
import {AssignmentComponent} from './assignment/assignment.component';
import {NoticeComponent} from './notice/notice.component';
import {ListTestsComponent} from './tests/list-tests/list-tests.component';
import {CreateTestComponent} from './tests/create-test/create-test.component';
import {CreateAssignmentComponent} from './assignment/create-assignment/create-assignment.component';
import {ListAssignmentsComponent} from './assignment/list-assignments/list-assignments.component';
import {ResultsComponent} from './results/results.component';

const TEST_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  }, {
    path: 'list',
    component: ListTestsComponent,
    data: {
      authorities: [],
      breadcrumb: 'All Tests'
    }
  }, {
    path: 'create',
    component: CreateTestComponent,
    data: {
      authorities: [],
      breadcrumb: 'Create Test'
    }
  }
];
const ASSIGNMENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  }, {
    path: 'list',
    component: ListAssignmentsComponent,
    data: {
      authorities: [],
      breadcrumb: 'All Assignments'
    }
  }, {
    path: 'create',
    component: CreateAssignmentComponent,
    data: {
      authorities: [],
      breadcrumb: 'Create Assigment'
    }
  }
];

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'notice',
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
    path: 'assignments',
    component: AssignmentComponent,
    data: {
      authorities: [],
      breadcrumb: 'Assignments'
    },
    children: ASSIGNMENT_ROUTES,
  }, {
    path: 'tests',
    component: TestsComponent,
    data: {
      authorities: [],
      breadcrumb: 'Tests'
    },
    children: TEST_ROUTES,
  }, {
    path: 'results',
    component: ResultsComponent,
    data: {
      authorities: [],
      breadcrumb: 'Results'
    }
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
