import {Component, Input} from '@angular/core';

@Component({
  selector: 'app-setup-time-table-preview',
  templateUrl: './setup-time-table-preview.component.html',
  styleUrls: ['../setup-time-table.component.scss']
})
export class SetupTimeTablePreviewComponent {
  @Input() header = [];
}
