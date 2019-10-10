import {Component, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';
import {ReportCardService} from '../../../../_service/report-card.service';
import {ToastrService} from 'ngx-toastr';
import {DomSanitizer} from '@angular/platform-browser';

@Component({
  selector: 'standard-report-preview',
  templateUrl: './standard-report-preview.component.html',
  styleUrls: ['./standard-report-preview.component.scss']
})
export class StandardReportPreviewComponent implements OnInit, OnDestroy {

  htmlPreview = true;

  sources = [];
  page = 0;
  size;

  subscriptionList = [];

  @Input() reportCardId;
  @Input() standardId;

  @Output() back = new EventEmitter();

  constructor(private reportCardService: ReportCardService,
              private toastr: ToastrService,
              private sanitizer: DomSanitizer) {
  }

  ngOnInit() {
    this.fetchSource(0);
  }

  fetchSource(page) {
    this.subscriptionList.push(
      this.reportCardService
        .getReportCardPreviewByReportCardAndStandard(this.reportCardId, this.standardId, page, 1, this.htmlPreview).subscribe(res => {
        const base64Content = res['content'][0];

        let source;
        if (this.htmlPreview) {
          source = this.sanitizer.bypassSecurityTrustResourceUrl(
            window.URL.createObjectURL(new Blob([this.b64DecodeUnicode(base64Content)], {type: 'text/html'})));
        } else {
          source = new Uint8Array(atob(base64Content).split('').map(char => char.charCodeAt(0)));
        }

        this.sources.push(source);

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

  b64DecodeUnicode(str) {
    return decodeURIComponent(Array.prototype.map.call(atob(str), function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach(s => s.unsubscribe());
    this.subscriptionList = [];
  }
}

