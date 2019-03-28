import {Component, OnInit} from '@angular/core';
import {diary} from './diary-data';
import { forkJoin, Observable } from 'rxjs';
import { StaffService } from '../../_service/staff.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-dairy',
  templateUrl: './diary.component.html',
  styleUrls: ['./diary.scss'],
})
export class DiaryComponent implements OnInit {
  diaryData = diary;
  activeTeacherId;

  constructor(private staffServece: StaffService,
              private toastr: ToastrService) {}

  ngOnInit(): void {
    this.activeTeacherId = Object.keys(this.diaryData).length > 0 ? Object.keys(this.diaryData)[0] : null;
    this.requestDataFromMultipleSources().subscribe(responseList => {
      console.log(responseList[0]);
      console.log(responseList[1]);
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  requestDataFromMultipleSources(): Observable<any[]> {
    const response1 = this.staffServece.getAllEventsOnGivenDateForSaff(1743, '2018-12-27');
    const response2 = this.staffServece.getScdByTeacher(1743);
    return forkJoin([response1, response2]);
  }

  getTeacherIdsFromDiaryData() {
    return Object.keys(this.diaryData);
  }
}
