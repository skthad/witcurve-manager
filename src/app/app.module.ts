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

@NgModule({
  declarations: [
    AppComponent,
    MainComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    MaterialModule,
    WitcurveManagerSharedModule,
    WitcurveManagerAcademicsModule,
    WitcurveCurriculumSetupModule,
    WitcurveHrManagementModule,
    WitcurveManagerInteractionModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
