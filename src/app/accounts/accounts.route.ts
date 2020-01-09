import {Routes} from '@angular/router';
import { FeeStructureComponent } from './fee-structure/fee-structure.component';
import {FeeTypeDescriptionComponent} from './fee-type-description/fee-type-description.component';
import {AcademicsComponent} from '../academics/academics.component';
import {AssignFeeComponent} from './assign-fee/assign-fee.component';

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'fee-type',
    pathMatch: 'full'
  }, {
    path: 'fee-type',
    component: FeeTypeDescriptionComponent,
    data: {
      authorities: [],
      breadcrumb: 'Fee Type'
    },
  }, {
    path: 'fee-structure',
    component: FeeStructureComponent,
    data: {
      authorities: [],
      breadcrumb: 'Fee Structure'
    },
  }, {
    path: 'assign-fee',
    component: AssignFeeComponent,
    data: {
      authorities: [],
      breadcrumb: 'Assign Fee'
    },
  }
];

export const ACCOUNT_ROUTES: Routes = [
  {
    path: 'accounts',
    component: AcademicsComponent,
    data: {
      authorities: [],
      breadcrumb: 'Accounts'
    },
    children: CHILD_ROUTES
  }
];
