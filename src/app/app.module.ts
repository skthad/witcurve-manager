import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppRoutingModule } from './app-routing.module';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import { AppComponent } from './app.component';
import {MainComponent} from './main/main.component';
import {MaterialModule} from './material.module';
import {WitcurveManagerSharedModule} from './shared';
import {WitcurveCurriculumSetupModule} from './curriculum-setup/curriculum-setup.module';
import {WitcurveManagerAcademicsModule} from './academics/academics.module';
import {WitcurveHrManagementModule} from './hr-management/hr-management.module';
import {WitcurveManagerInteractionModule} from './interaction/interaction.module';
import {AuthenticationService} from './_service/auth.service';
import {HTTP_INTERCEPTORS, HttpClientModule} from '@angular/common/http';
import {JwtInterceptor} from './_interceptors/jwt.interceptor';
import {ErrorInterceptor} from './_interceptors/error.interceptor';
import {ReactiveFormsModule} from '@angular/forms';
import {WitcurveStudentInfoModule} from './student-info/student-info.module';
import {GlobalService} from './_service/global.service';
import {SubjectService} from './_service/subject.service';
import {ExamService} from './_service/exam.service';
import {WitcurveSettingsModule} from './settings/settings.module';
import {HTTPListener, HTTPStatus} from './_interceptors/loader.interceptor';
import {ExcelService} from './_service/excel.service';
import {MessageService} from './_service/message.service';
import { GlobalConstantsService } from './_service/global-constants.service';
import { HrManagementGuard } from './_guards/hr-management.guard';
import { CurriculumSetupGuard } from './_guards/curriculum-setup.guard';
import {StudentAddEditGuard, StudentInfoGuard} from './_guards/student-info.guard';
import {AuthoritiesService} from './_service/authorities.service';
import { InteractionGuard } from './_guards/interaction.guard';
import { AcademicsGuard } from './_guards/academics.guard';
import { WitcurveManagerProxyModule } from './proxy/proxy.module';
import {InstiSettingsGuard, SchoolSettingsGuard, SettingsGuard} from './_guards/settings.guard';
import {WitcurveAnalyticsModule} from './analytics/analytics.module';
import { WitcurveManagerHomeModule } from './home/home.module';
import {APP_DATE_FORMATS, AppDateAdapter} from './_adaptor/date.adaptor';
import { DateAdapter, MAT_DATE_FORMATS } from '@angular/material';
import {AdminAnyGuard, SchoolTeacherGuard} from './_guards/role-auth.guard';
import { AnalyticsGuard } from './_guards/analytics.guard';
import {PdfViewerModule} from 'ng2-pdf-viewer';
import {AccountsModule} from './accounts/accounts.module';
import {AccountsService} from './_service/accounts.service';
import {SurveyFormService} from './_service/survey-form.service';
import {NgxStarRatingModule} from 'ngx-star-rating';

const LoaderServices = [HTTPListener, HTTPStatus];

@NgModule({
  declarations: [
    AppComponent,
    MainComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    ReactiveFormsModule,
    HttpClientModule,
    MaterialModule,
    WitcurveManagerSharedModule,
    WitcurveManagerAcademicsModule,
    WitcurveCurriculumSetupModule,
    WitcurveHrManagementModule,
    WitcurveStudentInfoModule,
    WitcurveManagerInteractionModule,
    WitcurveManagerProxyModule,
    WitcurveSettingsModule,
    WitcurveAnalyticsModule,
    WitcurveManagerHomeModule,
    PdfViewerModule,
    AccountsModule,
    NgxStarRatingModule,
  ],
  providers: [
    AuthenticationService,
    AuthoritiesService,
    GlobalService,
    GlobalConstantsService,
    ExcelService,
    ExamService,
    SubjectService,
    MessageService,
    AccountsService,
    SurveyFormService,
    ...LoaderServices,
    HrManagementGuard,
    CurriculumSetupGuard,
    StudentInfoGuard,
    StudentAddEditGuard,
    InteractionGuard,
    AcademicsGuard,
    SettingsGuard,
    InstiSettingsGuard,
    SchoolSettingsGuard,
    SchoolTeacherGuard,
    AdminAnyGuard,
    AnalyticsGuard,
    { provide: HTTP_INTERCEPTORS, useClass: HTTPListener, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
    { provide: DateAdapter, useClass: AppDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: APP_DATE_FORMATS }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
