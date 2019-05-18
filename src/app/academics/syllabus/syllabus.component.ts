import { Component, OnInit } from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {SyllabusService} from '../../_service/syllabus.service';
import {animate, style, transition, trigger} from '@angular/animations';
import {AuthoritiesService} from '../../_service/authorities.service';
import {SubjectService} from '../../_service/subject.service';

@Component({
  selector: 'app-syllabus',
  animations: [
    trigger(
      'enterAnimation', [
        transition(':enter', [
          style({transform: 'translateX(100%)', opacity: 0}),
          animate('500ms', style({transform: 'translateX(0)', opacity: 1}))
        ]),
        transition(':leave', [
          style({transform: 'translateX(0)', opacity: 1}),
          animate('500ms', style({transform: 'translateX(100%)', opacity: 0}))
        ])
      ]
    )
  ],
  templateUrl: './syllabus.component.html',
  styleUrls: ['./syllabus.component.scss']
})
export class SyllabusComponent implements OnInit {
  grade;
  uc;
  schoolInfoId;
  standardId;
  roles = [];
  isCurriculumSetupManager;
  staffStandards = [];
  courseList = [];
  selectedCourse;
  courseContentRaw = [];
  modifiedCC = [];

  constructor(private syllabusService: SyllabusService,
              private subjectService: SubjectService,
              private toastr: ToastrService,
              private authService: AuthenticationService,
              private router: Router, private authoritiesService: AuthoritiesService) {}

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.roles = this.uc.currentUser.authorities;
      this.isCurriculumSetupManager = this.authoritiesService.isCurriculumSetupManager();
      this.staffStandards = this.uc.staffStandards;
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.syllabusService.getCoursesBySchoolInfoIdandGrade(this.grade).subscribe(courses => {
      this.courseList = courses;
      if (this.uc.currentUser.type === 'TEACHING_STAFF') {
        const staffCourse = this.uc.standardCourseMap;
        this.courseList = this.courseList.filter((course) => {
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

  selectcourse($event, course) {
    this.selectedCourse = course;
    this.syllabusService.getCourseContentByCourseId(course.id).subscribe(courseContent => {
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
      this.modifiedCC = contentDs.sort((a, b) =>  parseFloat(a.parent.index) - parseFloat(b.parent.index));
    }
  }

  newSubTopic(cont) {
    cont.children.unshift({
      contentName: '',
      description: '',
      parentContentId: cont.parent.id,
      courseId: this.selectedCourse.id
    });
    cont.showChildren = true;
  }

  newTopic() {
    this.modifiedCC.unshift({
      parent: {
        contentName: '',
        description: '',
        courseId: this.selectedCourse.id
      },
      children: [],
      showChildren: false
    });
  }

  getMaxContentOrderSubtopic(topic) {
    let maxCO = 0;
    for (const key of topic.children) {
      maxCO = (key.contentOrder  && key.contentOrder > maxCO) ? key.contentOrder : maxCO;
    }

    return maxCO + 1;
  }

  saveSubTopic(topic, subtopic) {
    if (!subtopic.id) {
      const mco = this.getMaxContentOrderSubtopic(topic);
      subtopic.contentOrder = mco;
    }
    this.syllabusService.createOrUpdateTopicsForCourse([subtopic], this.selectedCourse.id).subscribe(data => {
      this.syllabusService.getCourseContentByCourseId(this.selectedCourse.id).subscribe(courseContent => {
        this.courseContentRaw = courseContent;
        this.modifyCC();
      });
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  deleteSubTopic(topic, subtopic, index) {
    if (!subtopic.id) {
      topic.children.splice(index, 1);
    } else {
      this.syllabusService.deleteSubTopic(subtopic.id).subscribe(data => {
        this.syllabusService.getCourseContentByCourseId(this.selectedCourse.id).subscribe(courseContent => {
          this.courseContentRaw = courseContent;
          this.modifyCC();
        });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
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

  toggleChildren(cont) {
    cont.parent.showChildren = !cont.parent.showChildren;
    cont.showChildren = !cont.showChildren;
  }

  publishCourse() {
    const selectedCourseId = this.selectedCourse.id;
    this.syllabusService.getCourse(selectedCourseId).subscribe(course => {
      course['contentPublished'] = true;
      this.subjectService.updateCourse(course).subscribe(updatedCourse => {
        this.toastr.success('Course has been published', 'Success', { closeButton: true });
        this.selectedCourse = updatedCourse;
      });
    });
  }
}
