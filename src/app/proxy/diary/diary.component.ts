import {Component, OnInit} from '@angular/core';
import {diary} from './diary-data';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { StaffService } from '../../_service/staff.service';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../../_service/auth.service';
import * as moment from 'moment';

@Component({
  selector: 'app-dairy',
  templateUrl: './diary.component.html',
  styleUrls: ['./diary.scss'],
})
export class DiaryComponent implements OnInit {
  // diaryData = diary;
  selectedStaff;
  userContext;
  schoolInfoId;
  staffData = [];
  isStaff = false;
  diaryData = [];
  existingScdsForDailyUpdate = [];

  subscriptionList: Subscription[] = [];

  days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

  constructor(private staffServece: StaffService,
              private authenticationService: AuthenticationService,
              private staffService: StaffService,
              private toastr: ToastrService) {}

  ngOnInit(): void {
    this.subscriptionList.push(this.authenticationService.getUserContextObservable().subscribe((data) => {
      this.userContext = data;
      this.schoolInfoId = this.userContext.currentAcademicSession.schoolInfo.id;
      if (data.currentUser.type !== 'TEACHING_STAFF') {
        this.isStaff = true;
        this.staffService.getStaffBySchoolInfo(this.schoolInfoId).subscribe((data) => {
          this.staffData = data;
        });
      } else {
        this.isStaff = true;
      }
    }));
  }

  requestDataFromMultipleSources(): Observable<any[]> {
    const response1 = this.staffServece.getAllEventsOnGivenDateForSaff(this.selectedStaff.id, moment().format('YYYY-MM-DD'));
    const response2 = this.staffServece.getScdByTeacher(this.selectedStaff.id);
    return forkJoin([response1, response2]);
  }

  changeSelectedStaff(staff) {
    this.selectedStaff = staff;
    this.requestDataFromMultipleSources().subscribe(responseList => {
      console.log(responseList[0]);
      console.log(responseList[1]);
      responseList[0].forEach((scd) => {
        let isDairyExist = false;
        responseList[1].forEach((diaryUpdate) => {
          if (scd.id === diaryUpdate.scd.id) {
            isDairyExist = true;
            this.diaryData.push(this.diaryData);
          }
        });
        if (!isDairyExist) {
          this.diaryData.push({
            isNew: true,
            scd: scd
          })
        }
      })
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }
}
