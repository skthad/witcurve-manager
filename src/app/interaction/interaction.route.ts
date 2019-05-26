import {Routes} from '@angular/router';
import {DiaryComponent} from '../proxy/diary/diary.component';
import {SmsComponent} from './sms/sms.component';
import {EmailComponent} from './email/email.component';
import { InteractionGuard } from '../_guards/interaction.guard';
import {StaffInAppMessagesComponent} from './staff-in-app-messages/staff-in-app-messages.component';

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'school_app',
    pathMatch: 'full'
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
  }, {
    path: 'staff_in_app',
    component: StaffInAppMessagesComponent,
    data: {
      authorities: [],
      pageTitle: 'staff_in_app.title',
      breadcrumb: 'In App Message'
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
