import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import { HomeComponent } from './home.component';
import { HOME_ROUTES } from './home.route';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...HOME_ROUTES]),
    MaterialModule,
  ],
  declarations: [
    HomeComponent,
  ],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveManagerHomeModule {}
