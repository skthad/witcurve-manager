import { Routes, Route } from '@angular/router';
import { ListExamComponent } from './list-exam/list-exam.component';
import { CreateExamsComponent } from './create-exam/create-exams.component';
import { ExamComponent } from './exam.component';
import { AcademicsGuard } from 'src/app/_guards/academics.guard';


const CHILD_ROUTES: Routes = [{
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

export const EXAM_ROUTE: Route = {
    path: 'exam',
    component: ExamComponent,
    canActivate: [AcademicsGuard],
    data: {
      authorities: [],
      pageTitle: 'academics.title',
      breadcrumb: 'Exam'
    },
    children: CHILD_ROUTES
};
