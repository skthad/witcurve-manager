import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';

import {WitcurveInputComponent} from './witcurve-input/witcurve-input.component';
import {WitcurveManagerSharedLibsModule} from './shared-libs.module';
import {WitcurveManagerSharedCommonModule} from './shared-common.module';
import {SectionsSelectComponent} from './sections-select/sections-select.component';
import {ConfirmPopupComponent} from './confirm-popup/confirm-popup.component';
import {ConfirmPopupService} from './confirm-popup/confirm-popup.service';
import {ToastrModule} from 'ngx-toastr';
import {SelectClassSectionComponent, SelectCSDialogComponent} from './select-class-section/select-class-section.component';
import {MaterialModule} from '../material.module';
import {BreadcrumbComponent} from './breadcrumb/breadcrumb.component';
import {RouterModule} from '@angular/router';
import {NoRecordsComponent} from './exceptional/no-records.component';
import {ClassDropdownComponent} from './class-dropdown/class-dropdown.component';
import {SectionsDropdownComponent} from './sections-dropdown/sections-dropdown.component';
import {MultiSelectDropdownWithFilterComponent} from './multi-select-dropdown-with-filter/multi-select-dropdown-with-filter.component';
import {DisableControlDirective} from './directives/disable-control.directive';
import {NgxMatSelectSearchModule} from 'ngx-mat-select-search';
import {BulkActionsComponent} from './bulk-actions/bulk-actions.component';
import {RecipentsComponent} from './recipents/recipents.component';
import {RecipentService} from './recipents/recipent.service';
import {FiltersComponent} from './filters/filters.component';
import {ConfirmationDialogComponent} from './confirmation-dialog/confirmation-dialog.component';
import {LoaderComponent} from './loader/loader.component';
import { MultiDatePicker } from './multi-select-date-picker/multi-date-picker.component';
import {ViewCalendarComponent} from './view-calendar/view-calendar.component';
import {MultiSelectComponent} from './multi-select/multi-select.component';
import {TwoDigitDecimalNumberDirective} from './directives/limt-two-decimals.directive';
import {NgxStarsModule} from 'ngx-stars';

@NgModule({
  imports: [
    WitcurveManagerSharedLibsModule,
    WitcurveManagerSharedCommonModule,
    MaterialModule,
    NgxMatSelectSearchModule,
    RouterModule,
    NgxStarsModule,
    ToastrModule.forRoot(),
  ],
  declarations: [
    WitcurveInputComponent,
    SectionsSelectComponent,
    ConfirmPopupComponent,
    BulkActionsComponent,
    SelectClassSectionComponent,
    DisableControlDirective,
    TwoDigitDecimalNumberDirective,
    SelectCSDialogComponent,
    BreadcrumbComponent,
    NoRecordsComponent,
    ClassDropdownComponent,
    SectionsDropdownComponent,
    MultiSelectDropdownWithFilterComponent,
    RecipentsComponent,
    FiltersComponent,
    ConfirmationDialogComponent,
    LoaderComponent,
    MultiDatePicker,
    ViewCalendarComponent,
    MultiSelectComponent,
  ],
  entryComponents: [SelectClassSectionComponent, SelectCSDialogComponent, ConfirmationDialogComponent, MultiSelectComponent],
  providers: [
    ConfirmPopupService,
    RecipentService
  ],
  exports: [
    WitcurveManagerSharedCommonModule,
    WitcurveInputComponent,
    SectionsSelectComponent,
    ConfirmPopupComponent,
    BulkActionsComponent,
    SelectClassSectionComponent,
    DisableControlDirective,
    TwoDigitDecimalNumberDirective,
    SelectCSDialogComponent,
    BreadcrumbComponent,
    NoRecordsComponent,
    ClassDropdownComponent,
    SectionsDropdownComponent,
    MultiSelectDropdownWithFilterComponent,
    RecipentsComponent,
    FiltersComponent,
    ConfirmationDialogComponent,
    LoaderComponent,
    MultiDatePicker,
    ViewCalendarComponent,
    NgxStarsModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]

})
export class WitcurveManagerSharedModule {
}
