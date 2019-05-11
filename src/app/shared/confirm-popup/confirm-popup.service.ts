import {EventEmitter, Injectable, Output} from '@angular/core';

@Injectable()
export class ConfirmPopupService {
  @Output() showPopup = new EventEmitter();
  @Output() confirmDelete = new EventEmitter();
  @Output() confirmCancel = new EventEmitter();

  deleteConfirm(data) {
    this.confirmDelete.emit(data);
  }

  confirmPopupCancel(data) {
    this.confirmCancel.emit(data);
  }
}
