import {Component, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';
import {ReportCardService} from '../../../../_service/report-card.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'standard-report-preview',
  templateUrl: './standard-report-preview.component.html',
  styleUrls: ['./standard-report-preview.component.scss']
})
export class StandardReportPreviewComponent implements OnInit, OnDestroy {

  sources = [];
  page = 0;
  size;

  subscriptionList = [];

  @Input() reportCardId;
  @Input() standardId;

  @Output() back = new EventEmitter();

  constructor(private reportCardService: ReportCardService,
              private toastr: ToastrService) {
  }

  ngOnInit() {
    this.fetchSource(0);
  }

  fetchSource(page) {
    this.subscriptionList.push(
      this.reportCardService.getReportCardPreviewByReportCardAndStandard(this.reportCardId, this.standardId, page, 1).subscribe(res => {
        const base64Content = res['content'][0];
        const byteArray = new Uint8Array(atob(base64Content).split('').map(char => char.charCodeAt(0)));
        this.sources.push(byteArray);

        if (!this.size) {
          this.size = res['totalPages'];
        }
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  cancelPreview() {
    this.sources = [];
    this.back.emit();
  }

  previous() {
    if (this.page !== 0) {
      this.page = this.page - 1;
    }
  }

  next() {
    if (this.page !== (this.size - 1)) {
      this.page = this.page + 1;

      if (!this.sources[this.page]) {
        this.fetchSource(this.page);
      }
    }
  }

  get src() {
    return this.sources[this.page];
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach(s => s.unsubscribe());
    this.subscriptionList = [];
  }
}

