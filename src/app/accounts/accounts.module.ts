import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {ACCOUNT_ROUTES} from './accounts.route';
import {FeeStructureComponent} from './fee-structure/fee-structure.component';
import {FeeTypeDescriptionComponent} from './fee-type-description/fee-type-description.component';

import {FeeTypeDialogComponent} from './fee-structure/Fee-Type-Dialog/Fee-TypeDialog.component';
import {AccountsComponent} from './accounts.component';
import {AssignFeeComponent} from './assign-fee/assign-fee.component';
import {ConformationDialogComponent} from './fee-structure/conformation dialog/conformationDialog.component';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...ACCOUNT_ROUTES]),
    MaterialModule,
  ],
  declarations: [
    AccountsComponent,
    FeeTypeDescriptionComponent,
    FeeStructureComponent,
    FeeTypeDialogComponent,
    AssignFeeComponent,
    ConformationDialogComponent
  ],
  entryComponents: [FeeTypeDialogComponent, ConformationDialogComponent],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AccountsModule {}
