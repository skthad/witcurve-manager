import {Component, EventEmitter, Output} from '@angular/core';
import { faFileExcel, faEnvelope, faComment } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-bulk-actions',
  template: `
    <fa-icon (click)="callToAction('EXCEl')" class="link" matTooltip="Import Excel" [icon]="faFileExcel"></fa-icon>&nbsp;&nbsp;
    <fa-icon (click)="callToAction('MAIL')" class="link" matTooltip="Send Email" [icon]="faEnvelope"></fa-icon>&nbsp;&nbsp;
    <fa-icon (click)="callToAction('MESSAGE')" class="link" matTooltip="Send SMS" [icon]="faComment"></fa-icon>
  `,
})
export class BulkActionsComponent {
  faFileExcel = faFileExcel;
  faEnvelope = faEnvelope;
  faComment = faComment;

  @Output() actionCalled = new EventEmitter();

  callToAction(type) {
    this.actionCalled.emit(type);
  }
}
