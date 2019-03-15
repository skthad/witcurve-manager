import { EventEmitter, Injectable, Output } from '@angular/core';

@Injectable()
export class RecipentService {
  @Output() recipentUpdated = new EventEmitter();

  emitRecipentUpdate() {
    this.recipentUpdated.emit();
  }
}
