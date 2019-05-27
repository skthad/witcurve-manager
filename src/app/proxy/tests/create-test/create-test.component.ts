import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AuthenticationService } from '../../../_service/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { StandardService } from '../../../_service/standard.service';
import * as moment from 'moment';
import { SyllabusService } from '../../../_service/syllabus.service';
import { GlobalService } from '../../../_service/global.service';
import { SettingsService } from '../../../_service/settings.service';
import { Subscription } from 'rxjs';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';

@Component({
  selector: 'app-create-test',
  templateUrl: './create-test.component.html',
  styleUrls: ['../tests.scss'],
})
export class CreateTestComponent implements OnInit, OnDestroy {
  test = {
    date: new Date(),
    description: '',
    name: '',
    topics: [],
    fullMarks: 100,
    scd: {
      id: null
    }
  };
  userContext;
  maxDate = new Date();
  minDate = new Date();
  standardId;
  courseId;
  eventId;
  allScdsData = [];
  daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  /***These are scds based on course***/
  selectableScds = [];
  /***parentCourseContentId: {courseContentObj: {}, children: []}***/
  courseContentObj = {};
  /***id: courseContent***/
  allCourseContents = {};
  parentCourseContentIds = [];
  isLoading = true;
  isEdit = false;
  schoolInfoId;
  courseContentLabelsForEditTest = [];
  subscriptionList: Subscription[] = [];

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private route: ActivatedRoute,
              private standardService: StandardService,
              private syllabusService: SyllabusService,
              private globalService: GlobalService,
              private settingsService: SettingsService,
              private toastr: ToastrService,
              private confirmPopupService: ConfirmPopupService) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.maxDate = new Date(this.userContext.currentSessionEndDate);
      this.standardId = this.route.snapshot.queryParamMap.get('standardId');
      this.courseId = this.route.snapshot.queryParamMap.get('courseId');
      this.eventId = this.route.snapshot.queryParamMap.get('id');
      if (this.eventId) {
       this.isEdit = true;
       this.settingsService.getEvent(this.eventId).subscribe((data) => {
         this.test = data;
         this.syllabusService.getCourseContentsByCourseForATeacher(this.courseId).subscribe((res) => {
           this.updateCourseContentObj(res);
           this.updateCourseContentLabels(data.courseContentIds);
         })
       })
        this.subscriptionList.push(this.confirmPopupService.confirmDelete.subscribe((test) => {
          this.removeTest(test);
        }));
      } else {
        this.syllabusService.getCourseContentsByCourseForATeacher(this.courseId).subscribe((data) => {
          this.updateCourseContentObj(data);
        })
      }
      this.standardService.getSCDByStandardId(this.standardId).subscribe((data) => {
        this.allScdsData = data;
        this.dateChanged(true);
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
        // this.cancelCreateorEdit();
        this.isLoading = false;
      })
    }
  }

  updateCourseContentLabels(courseContentIds) {
    if (courseContentIds) {
      this.courseContentLabelsForEditTest = [];
      for (const id of courseContentIds) {
        if (this.allCourseContents[id]) {
          const content = this.allCourseContents[id];
          this.courseContentLabelsForEditTest.push(`${content.index}) ${content.contentName}`)
        }
      }
    }
  }

  updateCourseContentObj(data) {
    for (const courseContent of data) {
      this.allCourseContents[courseContent.id] = {...courseContent};
      if (courseContent.parentContentId) {
        /***Means this is sub content, eg: 1.1***/
        if (!this.courseContentObj[courseContent.parentContentId]) {
          this.courseContentObj[courseContent.parentContentId] = {
            children: [{...courseContent}]
          }
          this.parentCourseContentIds.push(courseContent.parentContentId);
        } else {
          this.courseContentObj[courseContent.parentContentId].children.push({...courseContent});
        }
      } else {
        /***Means this is parent content, eg: 1 or 2 etc***/
        if (!this.courseContentObj[courseContent.id]) {
          this.courseContentObj[courseContent.id] = {
            courseContent: {...courseContent},
            children: [],
          }
          this.parentCourseContentIds.push(courseContent.id);
        } else {
          /***Means sub content object came before parent content object in the loop***/
          if (!this.courseContentObj[courseContent.id].courseContentObj) {
            this.courseContentObj[courseContent.id].courseContentObj = {...courseContent};
          }
        }
      }
    }
  }

  getParentCourseLabel(parentContentId) {
    return this.courseContentObj[parentContentId].courseContent.index + ') ' + this.courseContentObj[parentContentId].courseContent.contentName;
  }

  dateChanged(isFirstTime = false) {
    this.selectableScds = [];
    this.isLoading = true;
    for (const scd of this.allScdsData) {
      if (!scd.gsd.recess && scd.dayOfWeek === this.daysOfWeek[moment(this.test.date).isoWeekday() - 1] &&
      scd.courseTeacher && scd.courseTeacher.course.id === parseInt(this.courseId)) {
        const dt = scd.gsd;
        const stTime = this.globalService.convertTimeValuetoTime(dt.start);
        const stTimeMediraian = this.globalService.addAMorPMtoTime(dt.start);
        const endTime = this.globalService.addDurationToTime(stTime, dt.duration);
        const endTimeMedirian = this.globalService.addAMorPMtoTime(endTime);
        scd.label = `${stTimeMediraian} - ${endTimeMedirian}`;
        this.selectableScds.push(scd);
      }
    }
    if (this.selectableScds.length > 0 && !isFirstTime) {
      this.test.scd = {
        id: this.selectableScds[0].id
      }
    }
    this.isLoading = false;
  }

  cancelCreateorEdit() {
    this.router.navigate(['/proxy/tests']);
  }

  saveTest(test) {
    let finalTestObj = null;
    if (test) {
      finalTestObj = {...this.test};
    } else {
      finalTestObj = {...test}
    }
    finalTestObj['type'] = 'TEST';
    finalTestObj['standardId'] = this.standardId;
    finalTestObj['schoolInfoId'] = this.schoolInfoId;
    finalTestObj['scd'] = {
      id: test.slot
    };
    if (!finalTestObj.name) {
      this.toastr.error('Please enter test name', 'Error', { closeButton: true });
      return;
    }
    this.settingsService.createEvent([finalTestObj]).subscribe((data) => {
      console.log(data);
    })
  }

  removeTest(test) {
    this.settingsService.deleteEvent(test.id).subscribe((data) => {
      console.log(data);
      this.cancelCreateorEdit();
    }, error => {
      console.log(error);
      this.toastr.error(error, 'Error', { closeButton: true });
    })
  }

  deleteTest(test) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: test,
      popUpHeader: 'Delete',
      completeMessage: `Are you Sure? Do you want to delete test: ${test.name}`});
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
