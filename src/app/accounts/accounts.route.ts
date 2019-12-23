import {Routes} from '@angular/router';
import {NoticeComponent} from '../proxy/notice/notice.component';
import { StructureComponent } from './fee-structure/fee-structure.component';
import {TypeDescriptionComponent} from './fee-type-description/type-description-fee-structure.component';
import {AcademicsComponent} from '../academics/academics.component';

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'fee-type',
    pathMatch: 'full'
  }, {
    path: 'fee-type',
    component: TypeDescriptionComponent,
    data: {
      authorities: [],
      breadcrumb: 'Fee Type'
    },
  }, {
    path: 'fee-structure',
    component: StructureComponent,
    data: {
      authorities: [],
      breadcrumb: 'Fee Structure'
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
