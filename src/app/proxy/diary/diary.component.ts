import {Component, OnInit} from '@angular/core';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { StaffService } from '../../_service/staff.service';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../../_service/auth.service';
import * as moment from 'moment';
import { GlobalService } from '../../_service/global.service';
import { Router } from '@angular/router';
import { SyllabusService } from '../../_service/syllabus.service';
import { SettingsService } from 'src/app/_service/settings.service';

@Component({
  selector: 'app-diary',
  templateUrl: './diary.component.html',
  styleUrls: ['./diary.scss'],
})
export class DiaryComponent implements OnInit {
  selectedStaff;
  userContext;
  schoolInfoId;
  staffData = [];
  isStaff = false;
  diaryData = [];
  isClassesAvailableForToday = false;
  isStaffChanged = true;
  scdCourses = [];
  coursesWithContentObj = {};
  tagsDataWithCourseId = {};
  courseContentObj = {};
  subscriptionList: Subscription[] = [];
  selectedDate = new Date();
  minDate;
  maxDate = new Date();
  isToday = true;
  isHolidaySelected = false;
  holidayList = [];

  days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

  constructor(private staffService: StaffService,
              private authenticationService: AuthenticationService,
              private settingsService: SettingsService,
              private syllabusService: SyllabusService,
              private toastr: ToastrService,
              private globalSerive: GlobalService,
              private router: Router) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.minDate = new Date(this.userContext.currentSessionStartDate);
      this.holidayList = this.userContext.holidayList;
      if (this.userContext.currentUser.type !== 'TEACHING_STAFF') {
        this.isStaff = false;
        this.staffService.getActiveTeachingStaffListBySchoolInfoId().subscribe((data) => {
          this.staffData = data;
        });
      } else if (this.userContext.currentUser.type === 'TEACHING_STAFF') {
        this.isStaff = true;
        this.changeSelectedStaff(this.userContext.currentUser.staffDTO);
      }
    }
  }

  requestDataFromMultipleSources(): Observable<any[]> {
    const request = [this.staffService.getAllEventsOnGivenDateForSaff(this.selectedStaff.id, moment(this.selectedDate)
      .format('YYYY-MM-DD'))];
    if (this.isToday) {
      request.push(this.staffService.getScdByTeacher(this.selectedStaff.id));
    }
    return forkJoin(request);
  }

  getCourseContent() {
    const existingCourseContents = Object.keys(this.coursesWithContentObj);
    const courseIds = [];
    this.scdCourses.map((courseId) => {
      if (!existingCourseContents.includes(courseId)) {
        courseIds.push(courseId);
      }
    });
    if (courseIds.length > 0) {
      const requests = [];
      courseIds.map((id) => {
        requests.push(this.syllabusService.getCourseContentsByCourseForATeacher(id));
      });
      forkJoin(requests).subscribe((data) => {
        courseIds.map((id, index) => {
          this.coursesWithContentObj[id] = data[index];
          this.tagsDataWithCourseId[id] = [];
          data[index].map((courseContent) => {
            if (courseContent.parentContentId) {
              this.tagsDataWithCourseId[id].push({
                label: courseContent.index,
                id: courseContent.id,
                courseContent: courseContent,
              });
              this.courseContentObj[courseContent.id] = courseContent;
            }

          });
        });
        this.isStaffChanged = true;
      });
    } else {
      this.isStaffChanged = true;
    }
  }

  selectSyllabus(diary, selectedCourse) {
    if (this.isToday) {
      if (!diary.selectedCourseContents) {
        diary.selectedCourseContents = [selectedCourse.id];
      } else if (diary.selectedCourseContents) {
        if (diary.selectedCourseContents.includes(selectedCourse.id)) {
          const index = diary.selectedCourseContents.indexOf(selectedCourse.id);
          diary.selectedCourseContents.splice(index, 1);
        } else if (diary.selectedCourseContents.length < 3) {
          diary.selectedCourseContents.push(selectedCourse.id);
        }
      }
    }
  }

  updatedDiaryData() {
    this.isToday =  moment(this.selectedDate).format('YYYY-MM-DD') ===  moment().format('YYYY-MM-DD');
    if (!this.isDateInBetweenHolidays(moment(this.selectedDate).format('YYYY-MM-DD'))) {
      this.isHolidaySelected = false;
      this.diaryData = [];
      this.isStaffChanged = false;
      this.scdCourses = [];
      this.requestDataFromMultipleSources().subscribe(responseList => {
        this.isClassesAvailableForToday = false;
        const courseContentRequests = [];
        const eventIds = [];
        if (this.isToday) {

          responseList[1].forEach((scd) => {
            if (!this.scdCourses.includes(scd.courseTeacher.course.id)) {
              this.scdCourses.push(scd.courseTeacher.course.id);
            }
          });

          this.getCourseContent();

          responseList[1].forEach((scd) => {
            if (!scd.gsd.recess && scd.dayOfWeek === this.days[moment().isoWeekday() - 1]) {
              this.isClassesAvailableForToday = true;
              let isDiaryExist = false;
              const endTime = this.globalSerive.addDurationToTime(scd.gsd.start, scd.gsd.duration);
              const diaryObj = {
                scd: scd,
                courseId: scd.courseTeacher.course.id,
                masterSubject: scd.courseTeacher.course.masterSubject,
                masterDisplayName: scd.courseTeacher.course.displayName,
                standardId: scd.gsd.standard.id,
                standardName: this.globalSerive.getStandardNameFromStandardId(scd.gsd.standard.id),
                standard: scd.gsd.standard.id,
                periodStartTime: this.globalSerive.addAMorPMtoTime(scd.gsd.start),
                periodEndTime: this.globalSerive.addAMorPMtoTime(endTime),
              };
              responseList[0].forEach((diaryUpdate) => {
                if (diaryUpdate.type === 'DAILY_UPDATE' && scd.id === diaryUpdate.scd.id) {
                  courseContentRequests.push(this.staffService.getCourseContentsByEvent(diaryUpdate.id));
                  eventIds.push(diaryUpdate.id);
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
              if (!isDiaryExist && scd.gsd.status === 'ACTIVE' && this.isToday) {
                this.diaryData.push({
                  isNew: true,
                  scd: scd,
                  description: '',
                  ...diaryObj,
                });
              }
            }
          });
        } else {
          /***For previous days we just show what ever posted dialy updates***/
          responseList[0].forEach((diaryUpdate) => {
            if (diaryUpdate.type === 'DAILY_UPDATE') {
              if (!this.scdCourses.includes(diaryUpdate.scd.courseTeacher.course.id)) {
                this.scdCourses.push(diaryUpdate.scd.courseTeacher.course.id);
              }
            }
          });

          this.getCourseContent();

          responseList[0].forEach((diaryUpdate) => {
            if (diaryUpdate.type === 'DAILY_UPDATE') {
              this.isClassesAvailableForToday = true;
              const scd = diaryUpdate.scd;
              if (!this.scdCourses.includes(scd.courseTeacher.course.id)) {
                this.scdCourses.push(scd.courseTeacher.course.id);
              }

              courseContentRequests.push(this.staffService.getCourseContentsByEvent(diaryUpdate.id));
              eventIds.push(diaryUpdate.id);

              const endTime = this.globalSerive.addDurationToTime(scd.gsd.start, scd.gsd.duration);

              const diaryObj = {
                scd: scd,
                courseId: scd.courseTeacher.course.id,
                masterSubject: scd.courseTeacher.course.masterSubject,
                masterDisplayName: scd.courseTeacher.course.displayName,
                standardId: scd.gsd.standard.id,
                standardName: this.globalSerive.getStandardNameFromStandardId(scd.gsd.standard.id),
                standard: scd.gsd.standard.id,
                periodStartTime: this.globalSerive.addAMorPMtoTime(scd.gsd.start),
                periodEndTime: this.globalSerive.addAMorPMtoTime(endTime),
              };
              this.diaryData.push({
                isNew: false,
                description: diaryUpdate.description,
                id: diaryUpdate.id,
                isEditable: this.userContext.currentUser.login === diaryUpdate.createdBy,
                ...diaryObj,
              });
            }
          });
        }

        this.getCourseContentsForDiary(courseContentRequests, eventIds);
      }, (err) => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    } else {
      this.isHolidaySelected = true;
    }
  }

  getCourseContentsForDiary(requests, eventIds) {
    forkJoin(requests).subscribe((data) => {
      let index = 0;
      for (const eventId of eventIds) {
        for (const diary of this.diaryData) {
          if (diary.id === eventId && data[index]) {
            const cc = data[index];
            // @ts-ignore
            for (const courseContent of cc) {
              if (!diary['selectedCourseContents']) {
                diary['selectedCourseContents'] = [];
              }
              if (!diary['selectedCourseContents'].includes(courseContent.id) && courseContent.parentContentId) {
                diary['selectedCourseContents'].push(courseContent.id);
              }
            }
            break;
          }
        }
        index++;
      }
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
  getCourseContentData(selectedCourseContents, eventId) {
    const courseContents = [];
    for (const courseContentId of selectedCourseContents) {
      courseContents.push({
        'eventId': eventId,
        'courseContent': {
          'id': courseContentId
        }
      });
    }
    return courseContents;
  }

  submitDiary(diaryData) {
    if (!diaryData.description || diaryData.description === '') {
      this.toastr.error('Please add description', 'Error', { closeButton: true });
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
    };
    if (diaryData.isNew) {
      this.staffService.createEvents([event]).subscribe((data) => {
        if (diaryData.selectedCourseContents && diaryData.selectedCourseContents.length > 0) {
          const courseContents = this.getCourseContentData(diaryData.selectedCourseContents, data[0].id);
          this.settingsService.linkCourseContent(courseContents, data[0].id).subscribe((d) => {
            this.toastr.success('Diary Added', 'Success', { closeButton: true });
            this.updatedDiaryData();
          }, (err) => {
            this.toastr.error(err, 'Error', { closeButton: true });
          });
        } else {
          this.toastr.success('Diary Added', 'Success', { closeButton: true });
          this.updatedDiaryData();
        }
      }, (err) => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    } else {
      event['id'] = diaryData.id;
      this.staffService.updateEvents([event]).subscribe((data) => {
        if (diaryData.selectedCourseContents && diaryData.selectedCourseContents.length > 0) {
          this.settingsService.unlinkCourseContent(data[0].id).subscribe((d) => {
            const courseContents = this.getCourseContentData(diaryData.selectedCourseContents, data[0].id);
            this.settingsService.linkCourseContent(courseContents, data[0].id).subscribe(() => {
              this.toastr.success('Diary Updated', 'Success', {closeButton: true});
              this.updatedDiaryData();
            }, (err) => {
              this.toastr.error(err, 'Error', {closeButton: true});
            });
          });
        } else {
          this.settingsService.unlinkCourseContent(data[0].id).subscribe((d) => {
            this.toastr.success('Diary Updated', 'Success', {closeButton: true});
            this.updatedDiaryData();
          }, (err) => {
            this.toastr.error(err, 'Error', {closeButton: true});
          });
        }
      }, (err) => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

  isDateInBetweenHolidays(date) {
    for (const holiday of this.holidayList) {
      if ((new Date(holiday.date).getTime() <= new Date(date).getTime() &&
        new Date(holiday.endDate).getTime() >= new Date(date).getTime())) {
        return true;
      }
    }
    return false;
  }
}
