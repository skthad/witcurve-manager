import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RouterModule } from '@angular/router';
import {WitcurveManagerSharedModule} from '../shared';
import {ACADEMICS_ROUTE} from './academics.route';
import {AcademicsComponent} from './academics.component';
import {AttendanceComponent} from './attendance/attendance.component';

@NgModule({
    imports: [
        WitcurveManagerSharedModule,
        RouterModule.forChild([ ...ACADEMICS_ROUTE ])
    ],
    declarations: [
        AcademicsComponent,
        AttendanceComponent
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveManagerAcademicsModule {}
