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

@Component({
  selector: 'app-create-assignment',
  templateUrl: './create-assignment.component.html',
  styleUrls: ['../assignment.scss'],
})
export class CreateAssignmentComponent implements OnInit, OnDestroy {
  assignment = {
    date: new Date(),
    description: '',
    name: '',
    topics: [],
    fullMarks: 100,
    courseTeacher: {id: null}
  };
  userContext;
  maxDate = new Date();
  minDate = new Date();
  @Input() standardId;
  @Input() courseId;
  @Input() eventId;
  daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  /***parentCourseContentId: {courseContentObj: {}, children: []}***/
  courseContentObj = {};
  /***id: courseContent***/
  allCourseContents = {};
  parentCourseContentIds = [];
  isLoading = true;
  isEdit = false;
  schoolInfoId;
  courseContentLabelsForEditAssignment = [];
  subscriptionList: Subscription[] = [];
  standardName = '';
  course = null;
  courseTeachersList = [];
  isTeachingStaff;
  /***Used only when isTeachingStaff is true***/
  teachingStaffTeacher = false;
  isCustomTopic = false;
  customSyllabus = null;
  @Output() cancelEvent = new EventEmitter();

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private route: ActivatedRoute,
              private standardService: StandardService,
              private syllabusService: SyllabusService,
              private globalService: GlobalService,
              private settingsService: SettingsService,
              private toastr: ToastrService,
              private confirmPopupService: ConfirmPopupService) {
  }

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
      if (this.isTeachingStaff) {
        this.teachingStaffTeacher = this.userContext.currentUser.staffDTO;
      }
      this.globalService.getStandardListForSchoolInfo().subscribe((data) => {
        this.standardName = this.globalService.getStandardNameFromStandardId(parseInt(this.standardId));
      });
      this.syllabusService.getCourse(this.courseId).subscribe((data) => {
        this.course = data;
        this.assignment.name = this.course.masterSubject;
      });
      this.standardService.getActiveCoursTeachersByStandardId(this.standardId).subscribe((courseTeachers) => {
        for (const courseTeacher of courseTeachers) {
          if (courseTeacher.course.id === parseInt(this.courseId)) {
            if (!this.isTeachingStaff) {
              this.courseTeachersList.push(courseTeacher);
              if (!this.assignment.courseTeacher.id) {
                this.assignment.courseTeacher.id = courseTeacher.id;
              }
            } else {
              if (courseTeacher.teacher.id === this.userContext.currentUser.staffDTO.id) {
                this.courseTeachersList.push(courseTeacher);
                if (!this.assignment.courseTeacher.id) {
                  this.assignment.courseTeacher.id = courseTeacher.id;
                }
              }
            }
          }
        }
      });
      if (this.eventId) {
        this.isEdit = true;
        this.settingsService.getEvent(this.eventId).subscribe((data) => {
          this.assignment = data;
          if (this.assignment['keywords'] && this.assignment['keywords'].length > 0) {
            this.isCustomTopic = true;
            this.customSyllabus = this.assignment['keywords'][0];
          }
          if (!this.isCustomTopic) {
            this.syllabusService.getCourseContentsByCourseForATeacher(this.courseId).subscribe((res) => {
              this.updateCourseContentObj(res);
              this.updateCourseContentLabels(data.courseContentIds);
            });
          }
        });
        this.subscriptionList.push(this.confirmPopupService.confirmDelete.subscribe((assignment) => {
          this.removeAssignment(assignment);
        }));
      } else {
        this.syllabusService.getCourseContentsByCourseForATeacher(this.courseId).subscribe((data) => {
          this.updateCourseContentObj(data);
        });
      }
    }
  }

  updateCourseContentLabels(courseContentIds) {
    if (courseContentIds) {
      this.courseContentLabelsForEditAssignment = [];
      for (const id of courseContentIds) {
        if (this.allCourseContents[id]) {
          const content = this.allCourseContents[id];
          this.courseContentLabelsForEditAssignment.push(`${content.index}) ${content.contentName}`);
        }
      }
    }
  }

  updateCourseContentObj(data) {
    this.isLoading = true;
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
    this.isLoading = false;
  }

  getParentCourseLabel(parentContentId) {
    return this.courseContentObj[parentContentId].courseContent.index + ') ' + this.courseContentObj[parentContentId].courseContent.contentName;
  }

  dateChanged(isFirstTime = false) {

  }

  cancelCreateorEdit(data?) {
    this.cancelEvent.emit(data);
  }

  saveAssignment(assignment) {
    let finalAssignmentObj = null;
    if (assignment) {
      finalAssignmentObj = {...assignment};
    } else {
      finalAssignmentObj = {...this.assignment};
    }
    if (!finalAssignmentObj.name) {
      this.toastr.error('Please enter assignment name', 'Error', {closeButton: true});
      return;
    }
    if (!assignment && !finalAssignmentObj.description) {
      this.toastr.error('Please enter description', 'Error', {closeButton: true});
      return;
    }
    if (!finalAssignmentObj.courseTeacher || !finalAssignmentObj.courseTeacher.id) {
      this.toastr.error('Please select a slot', 'Error', {closeButton: true});
      return;
    }
    if (!this.isEdit && !this.isCustomTopic && (!finalAssignmentObj.topics || finalAssignmentObj.topics.length === 0)) {
      this.toastr.error('Please select a topic/add custom syllabus', 'Error', {closeButton: true});
      return;
    }
    if (!this.isEdit && this.isCustomTopic && (!this.customSyllabus)) {
      this.toastr.error('Please add a custom syllabus/select topics', 'Error', { closeButton: true });
      return;
    }
    if (!finalAssignmentObj.fullMarks && finalAssignmentObj.fullMarks !== 0) {
      this.toastr.error('Please enter full marks', 'Error', { closeButton: true });
      return;
    }
    finalAssignmentObj.date = moment(this.assignment.date).format('YYYY-MM-DD');
    finalAssignmentObj.courseTeacher = this.assignment.courseTeacher;
    finalAssignmentObj['type'] = 'ASSIGNMENT';
    finalAssignmentObj['standardId'] = this.standardId;
    finalAssignmentObj['schoolInfoId'] = this.schoolInfoId;
    if (this.isCustomTopic) {
      finalAssignmentObj['topics'] = [];
      finalAssignmentObj['keywords'] = [this.customSyllabus];
    }
    if (!this.isEdit) {
      this.settingsService.createEvent([finalAssignmentObj]).subscribe((data) => {
        if (!this.customSyllabus) {
          const courseContents = [];
          for (const courseContent of finalAssignmentObj.topics) {
            courseContents.push({
              eventId: data[0].id,
              courseContent: {
                id: courseContent
              }
            });
          }
          this.settingsService.linkCourseContent(courseContents, data[0].id).subscribe((d) => {
            this.toastr.success('Successfully created assignment', 'Success', {closeButton: true});
            this.cancelCreateorEdit(d);
          }, (err) => {
            this.toastr.error(err, 'Error', {closeButton: true});
          });
        } else {
          this.toastr.success('Successfully created assignment', 'Success', {closeButton: true});
          this.cancelCreateorEdit(data);
        }
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    } else {
      this.settingsService.updateEvent([finalAssignmentObj]).subscribe((data) => {
        this.toastr.success('Successfully updated assignment', 'Error', {closeButton: true});
        this.cancelCreateorEdit(data);
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    }
  }

  removeAssignment(assignment) {
    this.settingsService.deleteEvent(assignment.id).subscribe((data) => {
      console.log(data);
      this.cancelCreateorEdit();
    }, error => {
      console.log(error);
      this.toastr.error(error, 'Error', {closeButton: true});
    });
  }

  deleteAssignment(assignment) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({
      data: assignment,
      popUpHeader: 'Delete',
      completeMessage: `Are you Sure? Do you want to delete assignment: ${assignment.name}`
    });
  }

  isAssignmentDateAfterToday(assignment) {
    if (assignment) {
      return new Date().getTime() < new Date(assignment.date).getTime();
    }
    return false;
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
