import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {INTERACTION_ROUTES} from './interaction.route';
import { SmsComponent } from './sms/sms.component';
import { EmailComponent } from './email/email.component';
import { StaffInAppMessagesComponent } from './staff-in-app-messages/staff-in-app-messages.component';
import { AdminViewForStaffInappComponent } from './admin-view-for-staff-inapp/admin-view-for-staff-inapp.component';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...INTERACTION_ROUTES]),
    MaterialModule,
  ],
  declarations: [
    SmsComponent,
    EmailComponent,
    StaffInAppMessagesComponent,
    AdminViewForStaffInappComponent,
  ],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveManagerInteractionModule {}
