import { Routes } from '@angular/router';
import { AcademicsComponent } from './academics.component';
import { MarksEntryComponent } from './exam/marks-entry/marks-entry.component';
import {SyllabusComponent} from './syllabus/syllabus.component';
import { ResultsComponent } from './results/results.component';
import { AcademicsGuard } from '../_guards/academics.guard';
import {ExamComponent} from './exam/exam.component';
import {ListExamComponent} from './exam/list-exam/list-exam.component';
import {CreateExamsComponent} from './exam/create-exam/create-exams.component';
import {TimeTableComponent} from './time-table/time-table.component';
import {SetTargetComponent} from './set-target/set-target.component';
import {TrackTargetComponent} from './track-target/track-target.component';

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
},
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
}, {
    path: 'results',
    component: ResultsComponent,
    data: {
      authorities: [],
      breadcrumb: 'Results'
    }
},
  {
    path: 'exam',
    component: ExamComponent,
    canActivate: [AcademicsGuard],
    data: {
      authorities: [],
      pageTitle: 'academics.title',
      breadcrumb: 'Exam'
    },
    children: EXAM_CHILD_ROUTES
  },
{
    path: 'marks',
    component: MarksEntryComponent,
    data: {
        authorities: [],
        pageTitle: 'attendance.title',
        breadcrumb: 'Marks'
    }
}, {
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
    data: {
      authorities: [],
      breadcrumb: 'Time Table'
    }
  },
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
