import {Routes} from '@angular/router';
import {AttendanceComponent} from './attendance/attendance.component';
import {AcademicsComponent} from './academics.component';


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
    }];

export const ACADEMICS_ROUTE: Routes = [{
    path: 'academics',
    component: AcademicsComponent,
    data: {
        authorities: [],
        pageTitle: 'academics.title'
    },
    children: CHILD_ROUTES
}];
