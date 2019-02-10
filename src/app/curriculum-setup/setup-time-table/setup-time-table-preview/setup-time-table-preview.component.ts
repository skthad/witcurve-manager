import {Component, Input} from '@angular/core';
import {GlobalService} from '../../../_service/global.service';

@Component({
  selector: 'app-setup-time-table-preview',
  templateUrl: './setup-time-table-preview.component.html',
  styleUrls: ['../setup-time-table.component.scss']
})
export class SetupTimeTablePreviewComponent {
  @Input() header = [];
  daysOfWeek = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  constructor(private globalService: GlobalService){}

  getEndTime(startTime, duration) {
    const endTime = this.globalService.addDurationToTime(startTime, duration);
    return this.globalService.addAMorPMtoTime(endTime);
  }
}
