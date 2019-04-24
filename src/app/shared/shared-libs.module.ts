import { NgModule } from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@NgModule({
    imports: [
      NgbModule.forRoot(),
      FontAwesomeModule,
      CommonModule,
      ReactiveFormsModule,
    ],
    exports: [
      FormsModule,
      CommonModule,
      NgbModule,
      FontAwesomeModule,
      ReactiveFormsModule,
    ]
})
export class WitcurveManagerSharedLibsModule {}
