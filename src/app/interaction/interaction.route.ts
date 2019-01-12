import {Routes} from '@angular/router';
import {TimeTableComponent} from '../curriculum-setup/time-table/time-table.component';
import {SchoolAppComponent} from './school-app/school-app.component';
import {NoticeComponent} from './notice/notice.component';
import {DiaryComponent} from './diary/diary.component';

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'school_app',
    pathMatch: 'full'
  }, {
    path: 'school_app',
    component: SchoolAppComponent,
    data: {
      authorities: [],
      pageTitle: 'school_app.title'
    }
  }, {
    path: 'notice',
    component: NoticeComponent,
  }, {
    path: 'diary',
    component: DiaryComponent,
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
