import {Routes} from '@angular/router';
import {AcademicsComponent} from './academics.component';
import {SyllabusComponent} from './syllabus/syllabus.component';
import {AcademicsGuard} from '../_guards/academics.guard';
import {ExamComponent} from './exam/exam.component';
import {ListExamComponent} from './exam/list-exam/list-exam.component';
import {CreateExamsComponent} from './exam/create-exam/create-exams.component';
import {TimeTableComponent} from './time-table/time-table.component';
import {SetTargetComponent} from './set-target/set-target.component';
import {TrackTargetComponent} from './track-target/track-target.component';
import {AdminAnyGuard, SchoolTeacherGuard} from '../_guards/role-auth.guard';
import {AdminStaffTimeTableComponent} from './admin-staff-time-table/admin-staff-time-table.component';
import {ListPeriodicTestsComponent} from './periodic-tests/list-periodic-tests/list-periodic-tests.component';
import {CreatePeriodicTestsComponent} from './periodic-tests/create-periodic-tests/create-periodic-tests.component';
import {PeriodicTestsComponent} from './periodic-tests/periodic-tests.component';
import {ReportCardComponent} from './report-card/report-card.component';
import {ReportCardSettingsComponent} from './report-card/report-card-settings/report-card-settings.component';
import {ExamListComponent} from './report-card/exam-list/exam-list.component';
import {ReportPreviewDownloadComponent} from './report-card/report-preview-download/report-preview-download.component';

const EXAM_CHILD_ROUTES: Routes = [{
  path: '',
  redirectTo: 'list',
  pathMatch: 'full',
}, {
  path: 'list',
  component: ListExamComponent,
  data: {
    authorities: [],
    breadcrumb: 'All Exams'
  }
}, {
  path: 'create',
  component: CreateExamsComponent,
  data: {
    authorities: [],
    breadcrumb: 'Create Exam'
  }
}
];

const REPORT_CARD_CHILD_ROUTES: Routes = [{
  path: '',
  redirectTo: 'list',
  pathMatch: 'full',
}, {
  path: 'list',
  component: ExamListComponent,
  data: {
    authorities: [],
    breadcrumb: 'All Exams'
  }
}, {
  path: 'settings',
  component: ReportCardSettingsComponent,
  data: {
    authorities: [],
    breadcrumb: 'Report Card Settings'
  }
}, {
  path: 'preview_download',
  component: ReportPreviewDownloadComponent,
  data: {
    authorities: [],
    breadcrumb: 'Report Card Preview/Download'
  }
}
];

const PERIODIC_TESTS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  }, {
    path: 'list',
    component: ListPeriodicTestsComponent,
    data: {
      authorities: [],
      breadcrumb: 'All Periodic Tests'
    }
  }, {
    path: 'create',
    component: CreatePeriodicTestsComponent,
    data: {
      authorities: [],
      breadcrumb: 'Create Periodic Test'
    }
  }
];

const CHILD_ROUTES: Routes = [{
  path: '',
  redirectTo: 'attendance',
  pathMatch: 'full',
}, {
  path: 'syllabus',
  component: SyllabusComponent,
  data: {
    authorities: [],
    pageTitle: 'syllabus.title',
    breadcrumb: 'Syllabus'
  }
},
  {
    path: 'exam',
    component: ExamComponent,
    canActivate: [AcademicsGuard],
    data: {
      authorities: [],
      breadcrumb: 'Exam'
    },
    children: EXAM_CHILD_ROUTES
  },
  {
    path: 'report_card',
    component: ReportCardComponent,
    canActivate: [AcademicsGuard],
    data: {
      authorities: [],
      breadcrumb: 'Report Card'
    },
    children: REPORT_CARD_CHILD_ROUTES
  },
  {
    path: 'set_target',
    component: SetTargetComponent,
    data: {
      authorities: [],
      pageTitle: 'attendance.title',
      breadcrumb: 'Set Target'
    }
  }, {
    path: 'track_target',
    component: TrackTargetComponent,
    data: {
      authorities: [],
      pageTitle: 'attendance.title',
      breadcrumb: 'Track Target'
    }
  }, {
    path: 'time_table',
    component: TimeTableComponent,
    canActivate: [SchoolTeacherGuard],
    data: {
      authorities: [],
      breadcrumb: 'Time Table'
    }
  }, {
    path: 'staff_time_table',
    component: AdminStaffTimeTableComponent,
    canActivate: [AdminAnyGuard],
    data: {
      authorities: [],
      breadcrumb: 'Staff Time Table'
    }
  }, {
    path: 'periodic-tests',
    component: PeriodicTestsComponent,
    data: {
      authorities: [],
      breadcrumb: 'Periodic Tests'
    },
    children: PERIODIC_TESTS_ROUTES,
  }
];

export const ACADEMICS_ROUTE: Routes = [{
  path: 'academics',
  component: AcademicsComponent,
  canActivate: [AcademicsGuard],
  data: {
    authorities: [],
    pageTitle: 'academics.title',
    breadcrumb: 'Academics'
  },
  children: CHILD_ROUTES
}];
