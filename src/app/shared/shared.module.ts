import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

import {WitcurveInputComponent} from './witcurve-input/witcurve-input.component';
import {WitcurveManagerSharedLibsModule} from './shared-libs.module';
import {WitcurveManagerSharedCommonModule} from './shared-common.module';
import {SectionsSelectComponent} from './sections-select/sections-select.component';

@NgModule({
    imports: [
      WitcurveManagerSharedLibsModule,
      WitcurveManagerSharedCommonModule,
    ],
    declarations: [
        WitcurveInputComponent,
        SectionsSelectComponent
    ],
    providers: [
    ],
    exports: [
        WitcurveManagerSharedCommonModule,
        WitcurveInputComponent,
        SectionsSelectComponent
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]

})
export class WitcurveManagerSharedModule {}
