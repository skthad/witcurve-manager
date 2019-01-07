import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {INTERACTION_ROUTES} from './interaction.route';
import {SchoolAppComponent} from './school-app/school-app.component';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...INTERACTION_ROUTES]),
    MaterialModule,
  ],
  declarations: [
    SchoolAppComponent
  ],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveManagerInteractionModule {}
