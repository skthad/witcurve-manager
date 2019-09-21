import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { StandardService } from '../../_service/standard.service';
import { Observable } from 'rxjs/Observable';
import { forkJoin, Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { GlobalService } from '../../_service/global.service';
import { ConfirmPopupService } from '../../shared/confirm-popup/confirm-popup.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { AuthenticationService } from '../../_service/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-section-timetable',
  templateUrl: './section-timetable.component.html',
  styleUrls: ['./section-timetable.scss']
})
export class SectionTimetableComponent implements OnInit, OnDestroy {
  timeTableList = [];
  activatedPeriod;
  userContext;
  activatedPeriodCopy;
  /*{courseId: {teacherObj: {courseTeacherId: id, teacherdetails}, courseCode: sdas, etc}*/
  courseTeacher = {};
  standardCourseTeachersObj = [];
  grade;
  standardId;
  daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  activatedPeriodCourseTeacherOptions = [];
  activatedPeriodCourseIds = [];
  showNoDataMsg = false;
  /***This is to show the course teacher popup***/
  selectedCourseTeacherIndex;
  userAccessHasWrite;
  subscriptionList: Subscription[] = [];
  isLoading = false;

  isAddExtraCourseTeacherToaSlot = false;

  constructor(private toastr: ToastrService,
              private standardService: StandardService,
              private globalService: GlobalService,
              private authoritiesService: AuthoritiesService,
              private authenticationService: AuthenticationService,
              private router: Router,
              private confirmPopupService: ConfirmPopupService) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.userAccessHasWrite = this.authoritiesService.hasCurriculumSetupFullAccess();

      this.subscriptionList.push(this.confirmPopupService.confirmDelete.subscribe((id) => {
        this.confirmDeleteSCD(id);
      }));
    }
  }

  setInitialValues() {
    this.timeTableList = [];
    this.standardCourseTeachersObj = [];
    this.courseTeacher = {};
    this.showNoDataMsg = false;
    this.selectedCourseTeacherIndex = null;
  }

  changeClass($event) {
    this.grade = $event;
    this.setInitialValues();
    this.standardId = null;
  }

  sectionChanged($event) {
    this.standardId = $event;
    this.setInitialValues();
    if (this.standardId) {
      this.requestDataFromMultipleSources().subscribe(responseList => {
        this.isLoading = true;
        this.updateTimetableList(responseList[0]);
        this.standardCourseTeachersObj = responseList[1];
        this.updateCourseTeacherList(responseList[1]);
        this.updateCourseTeacherDetailsInTimetableList(responseList[2]);
        this.isLoading = false;
      });
    }
  }

  requestDataFromMultipleSources(): Observable<any[]> {
    const response1 = this.standardService.getActiveGSDsByStandardId(this.standardId);
    const response2 = this.standardService.getCourseTeacherByStandardId(this.standardId);
    const response3 = this.standardService.getSCDByStandardId(this.standardId);
    return forkJoin([response1, response2, response3]);
  }

  updateTimetableList(data) {
    for (const dt of data) {
      const stTime = this.globalService.convertTimeValuetoTime(dt.start);
      const stTimeWithMedirian = this.globalService.addAMorPMtoTime(stTime);
      const endTime = this.globalService.addDurationToTime(stTime, dt.duration);
      const endTimeWithMedirian = this.globalService.addAMorPMtoTime(endTime);
      const timeTable = {
        startTime: dt.start,
        label: `${stTimeWithMedirian} - ${endTimeWithMedirian}`,
        gsdId: dt.id,
        recess: dt.recess,
        details: {},
      };
      if (!dt.recess) {
        for (const dayOfWeek of this.daysOfWeek) {
          timeTable['details'][dayOfWeek] = {
            'courseId': null,
            'courseCode': null,
            'teacherId': null,
            'teacherName': null,
            'gsdId': dt.id,
            'courseTeacherObjs': [],
          };
        }
      }
      this.timeTableList.push(timeTable);
    }
    this.showNoDataMsg = true;
  }

  setInitialCourseTeacherObjsIntimeTableList() {
    for (const timeTable of this.timeTableList) {
      for (const day of this.daysOfWeek) {
        if (timeTable['details'][day]) {
          timeTable['details'][day]['courseTeacherObjs'] = [];
        }
      }
    }
  }

  updateCourseTeacherDetailsInTimetableList(scdData) {
    // this.timeTableList = [];
    this.isLoading = true;

    for (const scd of scdData) {
      for (const timeTable of this.timeTableList) {
        if (scd.gsd && scd.gsd.id === timeTable.gsdId) {
          // const courseTeacherObj = this.getCourseTeacherById(scd.courseTeacher.id);
          const courseTeacherObj = scd.courseTeacher;

          timeTable.courseTeacherId = courseTeacherObj.id;
          if (courseTeacherObj) {
            courseTeacherObj.teacherName = `${courseTeacherObj.teacher.firstName}
                ${courseTeacherObj.teacher.middleName ? courseTeacherObj.teacher.middleName : ''}
                ${courseTeacherObj.teacher.lastName}`;
            if (!timeTable['details'][scd.dayOfWeek]['courseId']) {
              timeTable['details'][scd.dayOfWeek] = {
                'courseId': courseTeacherObj.course.id,
                'courseCode': courseTeacherObj.course.courseCode,
                'masterSubject': courseTeacherObj.course.masterSubject,
                'displayName': courseTeacherObj.course.displayName,
                'teacherId': courseTeacherObj.teacher.id,
                'teacherName': (courseTeacherObj && courseTeacherObj.teacher) ?
                  `${courseTeacherObj.teacher.firstName}
                  ${courseTeacherObj.teacher.middleName ? courseTeacherObj.teacher.middleName : ''}
                  ${courseTeacherObj.teacher.lastName}` : '',
                'gsdId': scd.gsd.id,
                'scdId': scd.id,
                'courseTeacherId': courseTeacherObj.id,
                'courseTeacherObjs': [{
                  courseTeacherObj,
                  'teacherName': `${courseTeacherObj.teacher.firstName}
                  ${courseTeacherObj.teacher.middleName ? courseTeacherObj.teacher.middleName : ''}
                  ${courseTeacherObj.teacher.lastName}`,
                  'scdId': scd.id,
                  'gsdId': scd.gsd.id,
                  'courseId': courseTeacherObj.course.id,
                  'teacherId': courseTeacherObj.teacher.id,
                  'courseTeacherId': courseTeacherObj.id,
                }]
              };
            } else {
              timeTable['details'][scd.dayOfWeek]['courseTeacherObjs'].push({
                courseTeacherObj,
                'teacherName': `${courseTeacherObj.teacher.firstName}
                  ${courseTeacherObj.teacher.middleName ? courseTeacherObj.teacher.middleName : ''}
                  ${courseTeacherObj.teacher.lastName}`,
                'scdId': scd.id,
                'gsdId': scd.gsd.id,
                'courseId': courseTeacherObj.course.id,
                'teacherId': courseTeacherObj.teacher.id,
                'courseTeacherId': courseTeacherObj.id,
              });
            }
            break;
          }
        }
      }
    }
    this.isLoading = false;
  }

  getCourseTeacherById(courseTeacherId) {
    for (const courseTeacher of this.standardCourseTeachersObj) {
      if (courseTeacherId === courseTeacher.id) {
        return courseTeacher;
      }
    }
  }

  updateCourseTeacherList(data) {
    for (const ct of data) {
      if (!this.courseTeacher[ct.course.id]) {
        this.courseTeacher[ct.course.id] = {};
        this.courseTeacher[ct.course.id]['courseCode'] = ct.course.courseCode;
        this.courseTeacher[ct.course.id]['masterSubject'] = ct.course.masterSubject;
        this.courseTeacher[ct.course.id]['displayName'] = ct.course.displayName;
        this.courseTeacher[ct.course.id]['teachers'] = [];
      }
      const teacherObj = {
        id: ct.teacher.id,
        firstName: ct.teacher.firstName,
        middleName: ct.teacher.middleName,
        lastName: ct.teacher.lastName,
        courseTeacherId: ct.id
      };
      this.courseTeacher[ct.course.id]['teachers'].push(teacherObj);
    }
  }

  sendDetailsForToolTip(timeTableObj, day, timeTableIndex, isEdit = true) {
    if (this.userAccessHasWrite) {
      /***means adding new course to slot which has already a courseTeacher***/
      this.isAddExtraCourseTeacherToaSlot = !isEdit;
      this.activatedPeriod = {};
      this.activatedPeriod = Object.assign({}, timeTableObj);
      // this.activatedPeriod.period = timeTable.startTime;
      this.activatedPeriod.day = day;
      if (!this.selectedCourseTeacherIndex) {
        this.selectedCourseTeacherIndex = day + '-' + timeTableIndex;
      } else {
        const existingDay = this.selectedCourseTeacherIndex.split('-')[0];
        const existingTimeTableIndex = this.selectedCourseTeacherIndex.split('-')[1];
        if (existingDay === day && +existingTimeTableIndex === timeTableIndex) {
          this.selectedCourseTeacherIndex = null;
        } else {
          this.selectedCourseTeacherIndex = day + '-' + timeTableIndex;
        }
      }
      if (this.selectedCourseTeacherIndex) {
        this.getTeacherOptions();
      }
      this.activatedPeriodCopy = Object.assign({}, this.activatedPeriod);
    }
  }

  cancelSaveCourseTeacher(e) {
    e.stopPropagation();
    this.selectedCourseTeacherIndex = null;
  }

  getTeacherOptions() {
    this.activatedPeriodCourseTeacherOptions = [];
    this.activatedPeriodCourseIds = [];
    this.standardService.getCourseTeacherSuggestions(this.activatedPeriod.gsdId, this.activatedPeriod.day).subscribe((data) => {
      for (const ct of data) {
        if (!this.activatedPeriodCourseTeacherOptions[ct.course.id]) {
          this.activatedPeriodCourseIds.push(ct.course.id);
          this.activatedPeriodCourseTeacherOptions[ct.course.id] = {};
          this.activatedPeriodCourseTeacherOptions[ct.course.id]['courseCode'] = ct.course.courseCode;
          this.activatedPeriodCourseTeacherOptions[ct.course.id]['masterSubject'] = ct.course.masterSubject;
          this.activatedPeriodCourseTeacherOptions[ct.course.id]['displayName'] = ct.course.displayName;
          this.activatedPeriodCourseTeacherOptions[ct.course.id]['teachers'] = [];
        }
        const teacherObj = {
          id: ct.teacher.id,
          firstName: ct.teacher.firstName,
          middleName: ct.teacher.middleName,
          lastName: ct.teacher.lastName,
          courseTeacherId: ct.id
        };
        this.activatedPeriodCourseTeacherOptions[ct.course.id]['teachers'].push(teacherObj);
      }
    });
  }

  isCourseAndTeacherAvailable(timeTable, day) {
    const details = timeTable.details[day];
    if ((details.courseId || details.courseId === 0) && (details.teacherId || details.teacherId === 0)) {
      return true;
    } else {
      return false;
    }
  }

  getKeysFromObj(obj) {
    return Object.keys(obj);
  }

  clickedOnCourse($event) {
    $event.preventDefault();
    $event.stopPropagation();
  }

  updateCourseTeacherDetails() {
    this.standardService.getSCDByStandardId(this.standardId).subscribe(data => {
      this.setInitialCourseTeacherObjsIntimeTableList();
      this.updateCourseTeacherDetailsInTimetableList(data);
    });
  }

  activatedPeriodClassChanged() {
    this.activatedPeriod.teacherId = null;
  }

  getCourseTeacherIdFromActivatedPeriod() {
    if (this.activatedPeriod.courseId) {
      for (const teacher of this.activatedPeriodCourseTeacherOptions[this.activatedPeriod.courseId].teachers) {
        if (teacher.id === parseInt(this.activatedPeriod.teacherId)) {
          return teacher.courseTeacherId;
        }
      }
    }
  }

  deleteScd(scdId, courseCode, teacherName) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({
      data: scdId,
      popUpHeader: 'Delete',
      completeMessage: `Are you Sure? Do you want to delete assignment: ${courseCode} and ${teacherName}`
    });
  }

  confirmDeleteSCD(id) {
    this.standardService.deleteSCD(id).subscribe((data) => {
      this.sectionChanged(this.standardId);
      this.toastr.success('Sucessfully deleted', 'Success', {closeButton: true});
    }, error => {
      console.log(error);
      this.toastr.error(error, 'Error', {closeButton: true});
    });
  }

  saveSectionDetails($event) {
    $event.preventDefault();
    $event.stopPropagation();
    this.selectedCourseTeacherIndex = null;
    if (!this.activatedPeriod.courseId) {
      this.toastr.error('Please select course', 'Error', {closeButton: true});
      return;
    }
    if (!this.activatedPeriod.teacherId) {
      this.toastr.error('Please select teacher', 'Error', {closeButton: true});
      return;
    }
    this.activatedPeriodCopy = Object.assign({}, this.activatedPeriod);
    if (!this.activatedPeriod.scdId || this.isAddExtraCourseTeacherToaSlot) {
      const scd = {
        gsd: {
          id: this.activatedPeriod.gsdId
        },
        dayOfWeek: this.activatedPeriod.day,
        courseTeacher: {
          id: this.getCourseTeacherIdFromActivatedPeriod()
        }
      };
      this.standardService.createSCD(scd).subscribe((data) => {
        this.updateCourseTeacherDetails();
        this.toastr.success('Added course and teacher for this slot', 'Success', {closeButton: true});
      }, error => {
        console.log(error);
        this.toastr.error(error, 'Error', {closeButton: true});
      });
    } else {
      const scd = {
        gsd: {
          id: this.activatedPeriod.gsdId
        },
        dayOfWeek: this.activatedPeriod.day,
        courseTeacher: {
          id: this.getCourseTeacherIdFromActivatedPeriod()
        },
        id: this.activatedPeriod.scdId,
      };
      this.standardService.updateSCD(scd).subscribe((data) => {
        this.updateCourseTeacherDetails();
        this.toastr.success('Added Course, Teacher', 'Success', {closeButton: true});
      }, error => {
        console.log(error);
        this.toastr.error(error, 'Error', {closeButton: true});
      });
    }
    document.getElementById('timetable-th-0').click();
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
