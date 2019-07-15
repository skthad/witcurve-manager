import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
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
import { StaffService } from '../../../_service/staff.service';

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
  @Input() standardId;
  @Input() courseId;
  @Input() eventId;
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
  standardName = '';
  course = null;
  isTeachingStaff;
  isCustomTopic = false;
  customSyllabus = null;
  @Output() cancelEvent = new EventEmitter();

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private route: ActivatedRoute,
              private standardService: StandardService,
              private staffService: StaffService,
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
      if (!this.standardId) {
        this.standardId = this.route.snapshot.queryParamMap.get('standardId');
        this.courseId = this.route.snapshot.queryParamMap.get('courseId');
        this.eventId = this.route.snapshot.queryParamMap.get('id');
      }
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      this.globalService.getStandardListForSchoolInfo().subscribe((data) => {
        this.standardName = this.globalService.getStandardNameFromStandardId(parseInt(this.standardId));
      });
      this.syllabusService.getCourse(this.courseId).subscribe((data) => {
        this.course = data;
        this.test.name = this.course.masterSubject;
      });
      /***Means it is edit***/
      if (this.eventId) {
       this.isEdit = true;
       this.settingsService.getEvent(this.eventId).subscribe((data) => {
         this.test = data;
         if (this.test['keywords'] && this.test['keywords'].length > 0) {
           this.isCustomTopic = true;
           this.customSyllabus = this.test['keywords'][0];
         }
         if (!this.isCustomTopic) {
           this.syllabusService.getCourseContentsByCourseForATeacher(this.courseId).subscribe((res) => {
             this.updateCourseContentObj(res);
             this.updateCourseContentLabels(data.courseContentIds);
           });
         } else {
           this.isLoading = false;
         }
       });
        this.subscriptionList.push(this.confirmPopupService.confirmDelete.subscribe((test) => {
          this.removeTest(test);
        }));
      } else {
        this.syllabusService.getCourseContentsByCourseForATeacher(this.courseId).subscribe((data) => {
          this.updateCourseContentObj(data);
        });
      }
      if (!this.isTeachingStaff) {
        this.standardService.getSCDByStandardId(this.standardId).subscribe((data) => {
          this.allScdsData = data;
          this.dateChanged(true);
        }, err => {
          this.toastr.error(err, 'Error', {closeButton: true});
          // this.cancelCreateorEdit();
          this.isLoading = false;
        });
      } else {
        this.staffService.getScdByTeacherAndStandard(this.userContext.currentUser.staffDTO.id, this.standardId).subscribe((data) => {
          this.allScdsData = data;
          this.dateChanged(true);
        }, err => {
          this.toastr.error(err, 'Error', {closeButton: true});
          // this.cancelCreateorEdit();
          this.isLoading = false;
        });
      }

    }
  }

  updateCourseContentLabels(courseContentIds) {
    if (courseContentIds) {
      this.courseContentLabelsForEditTest = [];
      for (const id of courseContentIds) {
        if (this.allCourseContents[id]) {
          const content = this.allCourseContents[id];
          this.courseContentLabelsForEditTest.push(`${content.index}) ${content.contentName}`);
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
          };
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
          };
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
    return this.courseContentObj[parentContentId].courseContent.index + ') ' +
      this.courseContentObj[parentContentId].courseContent.contentName;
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
    if (this.selectableScds.length > 0 && (!isFirstTime || !this.isEdit)) {
      this.test.scd = {
        id: this.selectableScds[0].id
      };
    }
    this.isLoading = false;
  }

  cancelCreateorEdit(data?) {
    this.cancelEvent.emit(data);
  }

  saveTest(test) {
    let finalTestObj = null;
    if (test) {
      finalTestObj = {...test};
    } else {
      finalTestObj = {...this.test};
    }
    if (!finalTestObj.name) {
      this.toastr.error('Please enter test name', 'Error', { closeButton: true });
      return;
    }
    if (!test && !finalTestObj.description) {
      this.toastr.error('Please enter description', 'Error', { closeButton: true });
      return;
    }
    if (!finalTestObj.scd || !finalTestObj.scd.id) {
      this.toastr.error('Please select a slot', 'Error', { closeButton: true });
      return;
    }
    if (!this.isEdit && !this.isCustomTopic && (!finalTestObj.topics || finalTestObj.topics.length === 0)) {
      this.toastr.error('Please select a topic/add custom syllabus', 'Error', { closeButton: true });
      return;
    }
    if (!this.isEdit && this.isCustomTopic && (!this.customSyllabus)) {
      this.toastr.error('Please add a custom syllabus/select topics', 'Error', { closeButton: true });
      return;
    }
    if (!finalTestObj.fullMarks && finalTestObj.fullMarks !== 0) {
      this.toastr.error('Please enter full marks', 'Error', { closeButton: true });
      return;
    }
    finalTestObj.date = moment(this.test.date).format('YYYY-MM-DD');
    finalTestObj.scd = this.test.scd;
    finalTestObj['type'] = 'TEST';
    finalTestObj['standardId'] = this.standardId;
    finalTestObj['schoolInfoId'] = this.schoolInfoId;
    if (this.isCustomTopic) {
      delete finalTestObj['topics'];
      finalTestObj['keywords'] = [this.customSyllabus];
    }

    if (!this.isEdit) {
      this.settingsService.createEvent([finalTestObj]).subscribe((data) => {
        if (!this.customSyllabus) {
          const courseContents = [];
          for (const courseContent of finalTestObj.topics) {
            courseContents.push({
              eventId: data[0].id,
              courseContent: {
                id: courseContent
              }
            });
          }
          this.settingsService.linkCourseContent(courseContents, data[0].id).subscribe((d) => {
            this.toastr.success('Successfully created test', 'Success', {closeButton: true});
            this.cancelCreateorEdit(d);
          }, (err) => {
            this.toastr.error(err, 'Error', {closeButton: true});
          });
        } else {
          this.toastr.success('Successfully created test', 'Success', {closeButton: true});
          this.cancelCreateorEdit(data);
        }
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    } else {
      this.settingsService.updateEvent([finalTestObj]).subscribe((data) => {
        this.toastr.success('Successfully updated test', 'Error', { closeButton: true });
        this.cancelCreateorEdit(data);
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }

  }

  removeTest(test) {
    this.settingsService.deleteEvent(test.id).subscribe((data) => {
      console.log(data);
      this.cancelCreateorEdit();
    }, error => {
      console.log(error);
      this.toastr.error(error, 'Error', { closeButton: true });
    });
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
