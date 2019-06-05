import {Component, EventEmitter, Output} from '@angular/core';
import { faFilePdf, faFileExcel, faEnvelope, faComment } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-bulk-actions',
  template: `
    <fa-icon (click)="callToAction('EXCEl')" class="link" matTooltip="Import Excel" [icon]="faFileExcel"></fa-icon>&nbsp;&nbsp;
    <fa-icon (click)="callToAction('MAIL')" class="link" matTooltip="School Mail" [icon]="faEnvelope"></fa-icon>&nbsp;&nbsp;
    <fa-icon (click)="callToAction('MESSAGE')" class="link" matTooltip="SMS" [icon]="faComment"></fa-icon>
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
