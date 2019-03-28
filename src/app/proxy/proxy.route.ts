import {Routes} from '@angular/router';
import {DiaryComponent} from '../proxy/diary/diary.component';

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'diary',
    pathMatch: 'full'
  },  {
    path: 'diary',
    component: DiaryComponent,
    data: {
      authorities: [],
      pageTitle: 'add_class_section.title',
      breadcrumb: 'Diary'
    },
  }
];

export const PROXY_ROUTES: Routes = [
  {
    path: 'proxy',
    data: {
      authorities: [],
      breadcrumb: 'Proxy'
    },
    children: CHILD_ROUTES
  }
];
