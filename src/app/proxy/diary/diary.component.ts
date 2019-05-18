import {Component, OnInit} from '@angular/core';
import {diary} from './diary-data';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { StaffService } from '../../_service/staff.service';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../../_service/auth.service';
import * as moment from 'moment';
import { GlobalService } from '../../_service/global.service';
import { StudentService } from '../../_service/student.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-diary',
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
  isClassesAvailableForToday = false;
  isStaffChanged = true;

  subscriptionList: Subscription[] = [];

  days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

  constructor(private staffServece: StaffService,
              private authenticationService: AuthenticationService,
              private staffService: StaffService,
              private toastr: ToastrService,
              private globalSerive: GlobalService,
              private router: Router) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      if (this.userContext.currentUser.type !== 'TEACHING_STAFF') {
        this.isStaff = false;
        this.staffService.getStaffListBySchoolInfoId().subscribe((data) => {
          this.staffData = data;
        });
      } else if (this.userContext.currentUser.type === 'TEACHING_STAFF') {
        this.isStaff = true;
        this.changeSelectedStaff(this.userContext.currentUser.staffDTO);
      }
    }
  }

  requestDataFromMultipleSources(): Observable<any[]> {
    const response1 = this.staffServece.getAllEventsOnGivenDateForSaff(this.selectedStaff.id, moment().format('YYYY-MM-DD'));
    const response2 = this.staffServece.getScdByTeacher(this.selectedStaff.id);
    return forkJoin([response1, response2]);
  }

  updatedDiaryData() {
    this.diaryData = [];
    this.isStaffChanged = false;
    this.requestDataFromMultipleSources().subscribe(responseList => {
      this.isClassesAvailableForToday = false;
      responseList[1].forEach((scd) => {
        if (scd.dayOfWeek === this.days[moment().isoWeekday() - 1]) {
          this.isClassesAvailableForToday = true;
          let isDiaryExist = false;
          const endTime = this.globalSerive.addDurationToTime(scd.gsd.start, scd.gsd.duration);
          const diaryObj = {
            scd: scd,
            standardId: scd.gsd.standard.id,
            standardName: this.globalSerive.getStandardNameFromStandardId(scd.gsd.standard.id),
            standard: scd.gsd.standard.id,
            periodStartTime: this.globalSerive.addAMorPMtoTime(scd.gsd.start),
            periodEndTime: this.globalSerive.addAMorPMtoTime(endTime),
          }
          responseList[0].forEach((diaryUpdate) => {
            if (diaryUpdate.type === 'DAILY_UPDATE' && scd.id === diaryUpdate.scd.id) {
              isDiaryExist = true;
              this.diaryData.push({
                isNew: false,
                description: diaryUpdate.description,
                id: diaryUpdate.id,
                isEditable: this.userContext.currentUser.login === diaryUpdate.createdBy,
                ...diaryObj,
              });
            }
          });
          if (!isDiaryExist && scd.gsd.status === 'ACTIVE') {
            this.diaryData.push({
              isNew: true,
              scd: scd,
              description: "",
              ...diaryObj,
            })
          }
        }
      })
      this.isStaffChanged = true;
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  changeSelectedStaff(staff) {
    if (this.isStaffChanged) {
      if (!this.selectedStaff || this.selectedStaff.id !== staff.id) {
        this.diaryData = [];
        this.selectedStaff = staff;
        this.isClassesAvailableForToday = true;
        this.updatedDiaryData();
      }
    }
  }

  submitDiary(diaryData) {
    if (!diaryData.description || diaryData.description === '') {
      this.toastr.error('Please add a message', 'Error', { closeButton: true });
      return;
    }
    const event = {
      name: 'Diary Event',
      description: diaryData.description,
      scd: {
        id: diaryData.scd.id
      },
      type: 'DAILY_UPDATE',
      date: moment().format('YYYY-MM-DD'),
      standardId: diaryData.standardId,
      schoolInfoId: parseInt(this.schoolInfoId, 10),
    }
    if (diaryData.isNew) {
      this.staffService.createEvents([event]).subscribe((data) => {
        this.toastr.success('Diary Added', 'Success', { closeButton: true });
        this.updatedDiaryData();
      }, (err) => {
        this.toastr.error(err, 'Error', { closeButton: true });
      })
    } else {
      event['id'] = diaryData.id;
      this.staffService.updateEvents([event]).subscribe((data) => {
        this.toastr.success('Diary Updated', 'Success', { closeButton: true });
        this.updatedDiaryData();
      }, (err) => {
        this.toastr.error(err, 'Error', { closeButton: true });
      })
    }
  }
}
