import {Routes} from '@angular/router';
import {NoticeComponent} from '../proxy/notice/notice.component';
import {FeeStructureComponent} from './fee-structure/fee-structure.component';

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'fee-structure',
    pathMatch: 'full'
  }, {
    path: 'fee-structure',
    component: FeeStructureComponent,
    data: {
      authorities: [],
      breadcrumb: 'Fee Structure'
    },
  }
];

export const ACCOUNT_ROUTES: Routes = [
  {
    path: 'accounts',
    data: {
      authorities: [],
      breadcrumb: 'Accounts'
    },
    children: CHILD_ROUTES
  }
];
