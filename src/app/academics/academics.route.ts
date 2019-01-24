import { Routes } from '@angular/router';
import { AttendanceComponent } from './attendance/attendance.component';
import { AcademicsComponent } from './academics.component';
import { ExamsComponent } from './exams/exams.component';


const CHILD_ROUTES: Routes = [{
    path: '',
    redirectTo: 'attendance',
    pathMatch: 'full',
}, {
    path: 'attendance',
    component: AttendanceComponent,
    data: {
        authorities: [],
        pageTitle: 'attendance.title'
    }
},
{
    path: 'exams',
    component: ExamsComponent,
    data: {
        authorities: [],
        pageTitle: 'exams.title',
        breadcrumb: 'Exams'
    }
}];

export const ACADEMICS_ROUTE: Routes = [{
    path: 'academics',
    component: AcademicsComponent,
    data: {
        authorities: [],
        pageTitle: 'academics.title',
        breadcrumb: 'Academics'
    },
    children: CHILD_ROUTES
}];
