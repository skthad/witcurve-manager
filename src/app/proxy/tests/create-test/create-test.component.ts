import { Component, Input, OnInit } from '@angular/core';
import { AuthenticationService } from '../../../_service/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { StandardService } from '../../../_service/standard.service';
import * as moment from 'moment';
import { SyllabusService } from '../../../_service/syllabus.service';
import { GlobalService } from '../../../_service/global.service';

@Component({
  selector: 'app-create-test',
  templateUrl: './create-test.component.html',
  styleUrls: ['../tests.scss'],
})
export class CreateTestComponent implements OnInit {
  test = {
    date: new Date(),
    description: '',
    topics: [],
    fullMarks: 100,
  };
  userContext;
  maxDate = new Date();
  minDate = new Date();
  standardId;
  courseId;
  allScdsData = [];
  daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  /***These are scds based on course***/
  selectableScds = [];
  /***parentCourseContentId: {courseContentObj: {}, children: []}***/
  courseContentObj = {};
  parentCourseContentIds = [];
  isLoading = true;

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private route: ActivatedRoute,
              private standardService: StandardService,
              private syllabusService: SyllabusService,
              private globalService: GlobalService) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.maxDate = new Date(this.userContext.currentSessionEndDate);
      this.standardId = this.route.snapshot.queryParamMap.get('standardId');
      this.courseId = this.route.snapshot.queryParamMap.get('courseId');
      this.standardService.getSCDByStandardId(this.standardId).subscribe((data) => {
        this.allScdsData = data;
        this.dateChanged();
      })
      this.syllabusService.getCourseContentsByCourseForATeacher(this.courseId).subscribe((data) => {
        this.updateCourseContentObj(data);
      })
    }
  }

  updateCourseContentObj(data) {
    console.log(data);
    for (const courseContent of data) {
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

  dateChanged() {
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
    this.isLoading = false;
  }
}
