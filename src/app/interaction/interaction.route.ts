import {Routes} from '@angular/router';
import {TimeTableComponent} from '../curriculum-setup/time-table/time-table.component';
import {SchoolAppComponent} from './school-app/school-app.component';

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'school_app',
    pathMatch: 'full'
  },  {
    path: 'school_app',
    component: SchoolAppComponent,
    data: {
      authorities: [],
      pageTitle: 'school_app.title'
    }
  }
];

export const INTERACTION_ROUTES: Routes = [
  {
    path: 'interaction',
    data: {
      authorities: [],
      pageTitle: 'interaction.title'
    },
    children: CHILD_ROUTES
  }
];
