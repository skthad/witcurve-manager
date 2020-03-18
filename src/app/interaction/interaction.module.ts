import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {INTERACTION_ROUTES} from './interaction.route';
import {SmsComponent} from './sms/sms.component';
import {EmailComponent} from './email/email.component';
import {StaffInAppMessagesComponent} from './staff-in-app-messages/staff-in-app-messages.component';
import {AdminViewForStaffInappComponent} from './admin-view-for-staff-inapp/admin-view-for-staff-inapp.component';
import {ComposeInAmComponent} from './compose-in-am/compose-in-am.component';
import {AdminInAppMessagesComponent} from './admin-in-app-messages/admin-in-app-messages.component';
import {ComposeAdminComponent} from './compose-admin/compose-admin.component';
import { StaffLeaveApplicationComponent } from './staff-leave-application/staff-leave-application.component';
import { ComposeLeaveApplicationComponent } from './staff-leave-application/compose-leave-application/compose-leave-application.component';
import {TitleCasePipe} from '@angular/common';
import {SurveyFormComponent} from './survey-form/survey-form.component';
import {EditSectionDialogComponent} from './survey-form/edit-section-dialog/edit-section-dialog.component';
import {CreateSectionComponent} from './survey-form/create-section-dialog/create-section.component';
import {CreateQuestionDialogComponent} from './survey-form/create-question-dialog/create-question-dialog.component';
import {EditQuestionDialogComponent} from './survey-form/edit-question-dialog/edit-question-dialog.component';
import {DragDropModule} from '@angular/cdk/drag-drop';
import {PublishedSurveyFormComponent} from './survey-form/published-survey-form/published-survey-form.component';
import { PublishedSurveyResponsesComponent } from './survey-form/published-survey-form/published-survey-responses.component';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...INTERACTION_ROUTES]),
    MaterialModule,
    DragDropModule,
  ],
  declarations: [
    SmsComponent,
    EmailComponent,
    StaffInAppMessagesComponent,
    AdminViewForStaffInappComponent,
    ComposeInAmComponent,
    AdminInAppMessagesComponent,
    ComposeAdminComponent,
    StaffLeaveApplicationComponent,
    ComposeLeaveApplicationComponent,
    SurveyFormComponent,
    EditSectionDialogComponent,
    CreateSectionComponent,
    CreateQuestionDialogComponent,
    EditQuestionDialogComponent,
    PublishedSurveyFormComponent,
    PublishedSurveyResponsesComponent
  ],
  entryComponents: [ComposeInAmComponent, ComposeAdminComponent, ComposeLeaveApplicationComponent, EditSectionDialogComponent,
    CreateSectionComponent, CreateQuestionDialogComponent, EditQuestionDialogComponent],
  providers: [TitleCasePipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveManagerInteractionModule {
}
