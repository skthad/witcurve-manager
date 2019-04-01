import {Routes} from '@angular/router';
import {SchoolAppComponent} from './school-app/school-app.component';
import {DiaryComponent} from '../proxy/diary/diary.component';
import {SmsComponent} from './sms/sms.component';
import {EmailComponent} from './email/email.component';
import { InteractionGuard } from '../_guards/interaction.guard';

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
      pageTitle: 'school_app.title',
      breadcrumb: 'School App'
    }
  }, {
    path: 'diary',
    component: DiaryComponent,
    data: {
      authorities: [],
      pageTitle: 'add_class_section.title',
      breadcrumb: 'Diary'
    },
  }, {
    path: 'sms',
    component: SmsComponent,
    canActivate: [InteractionGuard],
    data: {
      authorities: [{
        userType: 'TEACHING_STAFF',
        canLoad: false,
      }],
      pageTitle: 'sma.title',
      breadcrumb: 'SMS',
    }
  }, {
    path: 'email',
    component: EmailComponent,
    data: {
      authorities: [],
      pageTitle: 'email.title',
      breadcrumb: 'Email'
    }
  }
];

export const INTERACTION_ROUTES: Routes = [
  {
    path: 'interaction',
    canActivate: [InteractionGuard],
    data: {
      authorities: [],
      pageTitle: 'interaction.title',
      breadcrumb: 'Interaction'
    },
    children: CHILD_ROUTES
  }
];
