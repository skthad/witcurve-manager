import {Component, OnDestroy, OnInit} from '@angular/core';
import {SyllabusService} from '../../_service/syllabus.service';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SubjectService} from '../../_service/subject.service';
import {AuthoritiesService} from '../../_service/authorities.service';

import * as moment from 'moment';

@Component({
  selector: 'app-set-target',
  templateUrl: './set-target.component.html',
  styleUrls: ['./set-target.component.scss']
})
export class SetTargetComponent implements OnInit, OnDestroy {

  uc;
  grade;
  courseList = [];
  selectedCourse;
  courseContentRaw = [];
  modifiedCC = [];

  constructor(private syllabusService: SyllabusService,
              private authService: AuthenticationService,
              private authoritiesService: AuthoritiesService,
              private subjectService: SubjectService,
              private router: Router,
              private toastr: ToastrService) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else if (this.authoritiesService.isTeachingStaff()) {
      this.toastr.error('Teacher does not have access to Set Target', 'Error', { closeButton: true });
      this.router.navigate(['/']);
    }
  }


  changeClass($event) {
    this.grade = $event;
    this.syllabusService.getCoursesBySchoolInfoIdandGrade(this.grade).subscribe(courses => {
      this.courseList = courses;
      if (this.uc.currentUser.type === 'TEACHING_STAFF') {
        const staffCourse = this.uc.standardCourseMap;
        this.courseList = this.courseList.filter((course) => {
          // tslint:disable-next-line:forin
          for (const key in staffCourse) {
            for (const cr of staffCourse[key]) {
              if (cr.id === course.id) {
                return true;
              }
            }
          }
        });
      }
    });
  }

  onCourseChange($event, course) {
    this.selectedCourse = course;
    this.syllabusService.getCourseContentByCourseId(this.selectedCourse.id).subscribe(courseContent => {
      this.courseContentRaw = courseContent;
      this.modifyCC();
    });
  }


  modifyCC() {
    this.modifiedCC = [];
    if (this.courseContentRaw.length > 0) {
      let co = this.courseContentRaw[0].index;
      const contentDs = [];
      let ind = 0;
      contentDs.push({parent: this.courseContentRaw[0], children: [], showChildren: false});
      for (const cc of this.courseContentRaw) {
        if (cc.index.split('.')[0] === co && cc.parentContentId) {
          contentDs[ind].children.push(cc);
        } else if (cc.index.split('.')[0] !== co) {
          ind++;
          contentDs.push({parent: cc, children: []});
          co = cc.index;
        }
      }

      let index2 = 0;
      for (const topic of contentDs) {
        const children = topic.children;
        contentDs[index2].chidren = children.sort((a, b) =>  a.contentOrder - b.contentOrder);
        index2++;
      }

      this.modifiedCC = contentDs.sort((a, b) =>  parseFloat(a.parent.index) - parseFloat(b.parent.index));
    }
  }

  getMaxContentOrderSubtopic(topic) {
    let maxCO = 0;
    for (const key of topic.children) {
      maxCO = (key.contentOrder  && key.contentOrder > maxCO) ? key.contentOrder : maxCO;
    }

    return maxCO + 1;
  }

  getMaxCOntentOrder(): Number {
    let maxCO = 0;
    for (const key of this.modifiedCC) {
      maxCO = (key.parent.contentOrder  && key.parent.contentOrder > maxCO) ? key.parent.contentOrder : maxCO;
    }

    return maxCO + 1;
  }

  saveTopic(topic) {
    if (!topic.id) {
      const mco = this.getMaxCOntentOrder();
      topic.contentOrder = mco;
    }
    this.syllabusService.createOrUpdateTopicsForCourse([topic], this.selectedCourse.id).subscribe(data => {
      this.syllabusService.getCourseContentByCourseId(this.selectedCourse.id).subscribe(courseContent => {
        this.courseContentRaw = courseContent;
        this.modifyCC();
      });
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  saveSubTopic(topic, subtopic) {
    const course = {...this.selectedCourse};
    course['contentPublished'] = false;

    this.subjectService.updateCourse(course).subscribe(course1 => {
      if (!subtopic.id) {
        const mco = this.getMaxContentOrderSubtopic(topic);
        subtopic.contentOrder = mco;
      }

      subtopic['targetDate'] = moment(subtopic['targetDate']).format('YYYY-MM-DD');

      this.syllabusService.createOrUpdateTopicsForCourse([subtopic], this.selectedCourse.id).subscribe(data => {
        this.syllabusService.getCourseContentByCourseId(this.selectedCourse.id).subscribe(courseContent => {

          course['contentPublished'] = true;
          this.subjectService.updateCourse(course).subscribe(course2 => {
            this.toastr.success('Target Set', 'Success', { closeButton: true });
          });

          this.courseContentRaw = courseContent;
          this.modifyCC();
        });

      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    });
  }

  ngOnDestroy(): void {
  }
}
