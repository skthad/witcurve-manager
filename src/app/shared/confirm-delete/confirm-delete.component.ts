import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {Subscription} from 'rxjs';
import {ConfirmDeleteService} from './confirm-delete.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-confirm-delete',
  templateUrl: './confirm-delete.component.html',
  styleUrls: ['confirm-delete.scss']
})
export class ConfirmDeleteComponent implements OnInit, OnDestroy {
  @ViewChild('confirmDelete') confirmDelete;
  deleteMessage;
  completeDeleteMessage;
  subscriptionList: Subscription[] = [];

  constructor(private confirmDeleteService: ConfirmDeleteService,
              public modalService: NgbModal) {}

  ngOnInit() {
    this.subscriptionList.push(
      this.confirmDeleteService.delete.subscribe((res) => {
        this.deleteMessage = res.deleteMessage;
        this.completeDeleteMessage = res.completeDeleteMessage;
        this.showModal(res.data);
      }),
    );
  }

  showModal(data) {
      this.modalService.open(this.confirmDelete, { backdrop: 'static' }).result.then(
        (result) => {
          this.confirmDeleteService.confirmDelete.emit(data);
          return;
        },
        (reason) => {
          return reason;
        },
      );
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
