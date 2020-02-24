import {Routes} from '@angular/router';
import {DiaryComponent} from '../proxy/diary/diary.component';
import {SmsComponent} from './sms/sms.component';
import {EmailComponent} from './email/email.component';
import {InteractionGuard} from '../_guards/interaction.guard';
import {StaffInAppMessagesComponent} from './staff-in-app-messages/staff-in-app-messages.component';
import {AdminAnyGuard, SchoolTeacherGuard} from '../_guards/role-auth.guard';
import {AdminViewForStaffInappComponent} from './admin-view-for-staff-inapp/admin-view-for-staff-inapp.component';
import {AdminInAppMessagesComponent} from './admin-in-app-messages/admin-in-app-messages.component';
import {StaffLeaveApplicationComponent} from './staff-leave-application/staff-leave-application.component';
import {SurveyFormComponent} from './survey-form/survey-form.component';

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
      pageTitle: 'sms.title',
      breadcrumb: 'SMS',
    }
  }, {
    path: 'email',
    component: EmailComponent,
    canActivate: [InteractionGuard],
    data: {
      authorities: [{
        userType: 'TEACHING_STAFF',
        canLoad: false,
      }],
      pageTitle: 'email.title',
      breadcrumb: 'Email'
    }
  }, {
    path: 'survey',
    component: SurveyFormComponent,
    // canActivate: [InteractionGuard],
    data: {
      authorities: [{
        userType: 'TEACHING_STAFF',
        canLoad: false,
      }],
      breadcrumb: 'Survey Form'
    }
  }, {
    path: 'staff_in_app',
    component: StaffInAppMessagesComponent,
    canActivate: [SchoolTeacherGuard],
    data: {
      authorities: [],
      pageTitle: 'staff_in_app.title',
      breadcrumb: 'In App Message'
    }
  }, {    path: 'staff_leave_application',
    component: StaffLeaveApplicationComponent,
    canActivate: [SchoolTeacherGuard],
    data: {
      authorities: [],
      pageTitle: 'staff_leave_application.title',
      breadcrumb: 'Leave Application'
    }
  }, {
    path: 'admin_in_app',
    component: AdminInAppMessagesComponent,
    canActivate: [AdminAnyGuard],
    data: {
      authorities: [],
      pageTitle: 'admin_in_app.title',
      breadcrumb: 'In App Message'
    }
  }, {
    path: 'staff_messages',
    component: AdminViewForStaffInappComponent,
    data: {
      authorities: [],
      pageTitle: 'staff_in_app.title',
      breadcrumb: 'Staff In App Message'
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
