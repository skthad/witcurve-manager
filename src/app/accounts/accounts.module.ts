import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {ACCOUNT_ROUTES} from './accounts.route';
import {FeeStructureComponent} from './fee-structure/fee-structure.component';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...ACCOUNT_ROUTES]),
    MaterialModule,
  ],
  declarations: [FeeStructureComponent],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AccountsModule {}
