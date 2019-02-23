import {Component, EventEmitter, Output} from '@angular/core';
import { faFilePdf, faFileExcel, faEnvelope, faComment } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-bulk-actions',
  template: `
    <fa-icon (click)="callToAction('PDF')" class="link" title="Import PDF" [icon]="faFilePdf"></fa-icon>&nbsp;&nbsp;
    <fa-icon (click)="callToAction('EXCEl')" class="link" title="Import Excel" [icon]="faFileExcel"></fa-icon>&nbsp;&nbsp;
    <fa-icon (click)="callToAction('MAIL')" class="link" title="School Mail" [icon]="faEnvelope"></fa-icon>&nbsp;&nbsp;
    <fa-icon (click)="callToAction('MESSAGE')" class="link" title="SMS" [icon]="faComment"></fa-icon>
  `,
})
export class BulkActionsComponent {
  faFilePdf = faFilePdf;
  faFileExcel = faFileExcel;
  faEnvelope = faEnvelope;
  faComment = faComment;

  @Output() actionCalled = new EventEmitter();

  callToAction(type) {
    this.actionCalled.emit(type);
  }
}
