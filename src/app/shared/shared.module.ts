import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

import {WitcurveInputComponent} from './witcurve-input/witcurve-input.component';
import {WitcurveManagerSharedLibsModule} from './shared-libs.module';
import {WitcurveManagerSharedCommonModule} from './shared-common.module';
import {SectionsSelectComponent} from './sections-select/sections-select.component';
import {ConfirmDeleteComponent} from './confirm-delete/confirm-delete.component';
import {ConfirmDeleteService} from './confirm-delete/confirm-delete.service';
import {ToastrModule} from 'ngx-toastr';
import {NgxMaterialTimepickerModule} from 'ngx-material-timepicker';

@NgModule({
    imports: [
      WitcurveManagerSharedLibsModule,
      WitcurveManagerSharedCommonModule,
      ToastrModule.forRoot(),
    ],
    declarations: [
        WitcurveInputComponent,
        SectionsSelectComponent,
        ConfirmDeleteComponent
    ],
    providers: [
      ConfirmDeleteService
    ],
    exports: [
        WitcurveManagerSharedCommonModule,
        WitcurveInputComponent,
        SectionsSelectComponent,
        ConfirmDeleteComponent
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]

})
export class WitcurveManagerSharedModule {}
