import {EventEmitter, Injectable, Output} from '@angular/core';

@Injectable()
export class ConfirmPopupService {
  @Output() showPopup = new EventEmitter();
  @Output() confirmDelete = new EventEmitter();

  deleteConfirm(data) {
    this.confirmDelete.emit(data);
  }
}
