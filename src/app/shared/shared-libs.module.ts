import { NgModule } from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {FileUploadModule} from 'ng2-file-upload';

@NgModule({
    imports: [
      NgbModule.forRoot(),
      FontAwesomeModule,
      CommonModule,
      ReactiveFormsModule,
      FileUploadModule,
    ],
    exports: [
      FormsModule,
      CommonModule,
      NgbModule,
      FontAwesomeModule,
      ReactiveFormsModule,
      FileUploadModule,
    ]
})
export class WitcurveManagerSharedLibsModule {}
