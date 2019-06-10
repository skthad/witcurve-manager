import {Component, EventEmitter, Output} from '@angular/core';
import { faFileExcel, faEnvelope, faComment } from '@fortawesome/free-solid-svg-icons';
import {AuthoritiesService} from '../../_service/authorities.service';

@Component({
  selector: 'app-bulk-actions',
  template: `
    <fa-icon (click)="callToAction('EXCEl')" class="link" matTooltip="Export Excel" [icon]="faFileExcel"></fa-icon>&nbsp;&nbsp;
    <fa-icon *ngIf="!isTeacher" (click)="callToAction('MAIL')" class="link" matTooltip="Send Email" [icon]="faEnvelope">
    </fa-icon>&nbsp;&nbsp;
    <fa-icon *ngIf="!isTeacher" (click)="callToAction('MESSAGE')" class="link" matTooltip="Send SMS" [icon]="faComment"></fa-icon>
  `,
})
export class BulkActionsComponent {
  faFileExcel = faFileExcel;
  faEnvelope = faEnvelope;
  faComment = faComment;
  isTeacher;

  @Output() actionCalled = new EventEmitter();

  constructor(private authoritiesService: AuthoritiesService) {
    this.isTeacher = this.authoritiesService.isTeachingStaff();
  }

  callToAction(type) {
    this.actionCalled.emit(type);
  }
}
