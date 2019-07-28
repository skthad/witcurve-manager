import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {Subscription} from 'rxjs';
import {ConfirmPopupService} from './confirm-popup.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-confirm-popup',
  templateUrl: './confirm-popup.component.html',
})
export class ConfirmPopupComponent implements OnInit, OnDestroy {
  @ViewChild('confirmPopup') confirmPopup;
  deleteMessage;
  completeMessage;
  popUpHeader = 'Delete';
  subscriptionList: Subscription[] = [];
  hideConfirmBtn = false;

  constructor(private confirmPopupService: ConfirmPopupService,
              public modalService: NgbModal) {}

  ngOnInit() {
    this.subscriptionList = [];
    this.subscriptionList.push(
      this.confirmPopupService.showPopup.subscribe((res) => {
        this.deleteMessage = res.deleteMessage;
        this.completeMessage = res.completeMessage;
        this.popUpHeader = res.popUpHeader;
        this.hideConfirmBtn = res.data ? res.data.hideConfirmBtn : false;
        this.showModal(res.data);
      }),
    );
  }

  showModal(data) {
    this.modalService.dismissAll();
      this.modalService.open(this.confirmPopup, { backdrop: 'static' }).result.then(
        (result) => {
          this.confirmPopupService.confirmDelete.emit(data);
          return;
        },
        (reason) => {
          this.confirmPopupService.confirmPopupCancel(data);
          return reason;
        },
      );
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
