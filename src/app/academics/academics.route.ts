import { Routes } from '@angular/router';
import { AcademicsComponent } from './academics.component';
import { ExamsComponent } from './exams/exams.component';
import { MarksEntryComponent } from './exam/marks-entry/marks-entry.component';
import {ExamComponent} from './exam/exam.component';
import {SyllabusComponent} from './syllabus/syllabus.component';
import { ResultsComponent } from './results/results.component';
import { AcademicsGuard } from '../_guards/academics.guard';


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
},{
    path: 'results',
    component: ResultsComponent,
    data: {
      authorities: [],
      breadcrumb: 'Results'
    }
},
{
    path: 'exams',
    component: ExamsComponent,
    data: {
      authorities: [],
      pageTitle: 'exams.title',
      breadcrumb: 'Exams'
    },
},
{
    path: 'exam',
    component: ExamComponent,
    data: {
      authorities: [],
      pageTitle: 'exam.title',
      breadcrumb: 'Exam'
    },
},
{
    path: 'marks',
    component: MarksEntryComponent,
    data: {
        authorities: [],
        pageTitle: 'attendance.title',
        breadcrumb: 'Marks'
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
