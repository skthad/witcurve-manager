import {Routes, Route} from '@angular/router';
import { TestsComponent } from './tests.component';

const CHILD_ROUTES: Routes = [

];

export const TEST_ROUTE: Route =
  {
    path: 'tests',
    data: {
      authorities: [],
      breadcrumb: 'Tests'
    },
    component: TestsComponent,
    children: CHILD_ROUTES
  }
;
