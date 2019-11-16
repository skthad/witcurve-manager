import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {ACCOUNT_ROUTES} from './accounts.route';
import {FeeStructureComponent} from './fee-structure/fee-structure.component';
import {TypeDescriptionFeeStructureComponent}from './fee-structure/type-description-fee-structure/type-description-fee-structure.component';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...ACCOUNT_ROUTES]),
    MaterialModule,
  ],
  declarations: [
    FeeStructureComponent,
    TypeDescriptionFeeStructureComponent
  ],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AccountsModule {}
