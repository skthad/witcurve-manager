import {Routes} from '@angular/router';
import {HomeComponent} from './home.component';

export const HOME_ROUTES: Routes = [
  /*{
    path: '',
    data: {
      authorities: [],
      breadcrumb: ''
    },
    component: HomeComponent,
  },*/
  {
    path: 'home',
    data: {
      authorities: [],
      breadcrumb: ''
    },
    component: HomeComponent,
  }
];
