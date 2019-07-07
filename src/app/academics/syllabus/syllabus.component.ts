import {Component, OnDestroy, OnInit} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {SyllabusService} from '../../_service/syllabus.service';
import {animate, style, transition, trigger} from '@angular/animations';
import {AuthoritiesService} from '../../_service/authorities.service';
import {SubjectService} from '../../_service/subject.service';
import {forkJoin, Subscription} from 'rxjs';
import {ConfirmationDialogComponent} from '../../shared/confirmation-dialog/confirmation-dialog.component';
import {MatDialog} from '@angular/material';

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
export class SyllabusComponent implements OnInit, OnDestroy {
  grade;
  uc;
  schoolInfoId;
  standardId;
  roles = [];
  isCurriculumSetupManager;
  isTeachingStaff;
  hasCurriculumSetupFullAccess;
  staffStandards = [];
  courseList = [];
  selectedCourse;
  courseContentRaw = [];
  modifiedCC = [];

  subscriptionList: Subscription[] = [];

  constructor(private syllabusService: SyllabusService,
              private subjectService: SubjectService,
              private toastr: ToastrService,
              private authService: AuthenticationService,
              private router: Router,
              private authoritiesService: AuthoritiesService,
              public dialog: MatDialog) {}

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.roles = this.uc.currentUser.authorities;
      this.isCurriculumSetupManager = this.authoritiesService.isCurriculumSetupManager();
      this.isTeachingStaff = this.authoritiesService.isTeachingStaff();
      this.hasCurriculumSetupFullAccess = this.authoritiesService.hasCurriculumSetupFullAccess();
      this.staffStandards = this.uc.staffStandards;
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.selectedCourse = undefined;
    this.subscriptionList.push(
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
      })
    );
  }

  selectcourse($event, course) {
    this.selectedCourse = course;
    this.subscriptionList.push(
      this.syllabusService.getAllCourseContentByCourseId(course.id).subscribe(courseContent => {
        this.courseContentRaw = courseContent;
        this.modifyCC();
      })
    );
  }

  modifyCC() {
    this.modifiedCC = [];
    if (this.courseContentRaw.length > 0) {
      let co = this.courseContentRaw[0].index;
      const contentDs = [];
      let ind = 0;
      contentDs.push({parent: this.courseContentRaw[0], children: []});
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

  newSubTopic(cont) {
    cont.children.push({
      contentName: '',
      description: '',
      parentContentId: cont.parent.id,
      courseId: this.selectedCourse.id,
      isEdit: true
    });
  }

  newTopic() {
    this.modifiedCC.unshift({
      parent: {
        contentName: '',
        description: '',
        courseId: this.selectedCourse.id,
        isEdit: true
      },
      children: [],
    });
  }

  deleteTopic(topic, index) {
    if (!topic.id) {
       this.modifiedCC.splice(index, 1);
    } else {
      this.subscriptionList.push(
        this.syllabusService.deleteTopic(topic.id).subscribe(data => {
          this.getCourseContent();
        }, err => {
          this.toastr.error(err, 'Error', { closeButton: true });
        })
      );
    }
  }


  getMaxContentOrderSubtopic(topic) {
    let maxCO = 0;
    for (const key of topic.children) {
      maxCO = (key.contentOrder  && key.contentOrder > maxCO) ? key.contentOrder : maxCO;
    }

    return maxCO + 1;
  }

  saveSubTopic(topic, subtopic) {
    if (subtopic.isEdit) {

      if (!subtopic.contentName) {
        this.toastr.error('Title is Required', 'Error', { closeButton: true });
        return;
      }

      if (!subtopic.id) {
        const mco = this.getMaxContentOrderSubtopic(topic);
        subtopic.contentOrder = mco;
      }
      this.subscriptionList.push(
        this.syllabusService.createOrUpdateTopicsForCourse([subtopic], this.selectedCourse.id).subscribe(data => {
          subtopic.id = data[0].id;
          subtopic.index =  topic.parent.index + '.' +  data[0].contentOrder;
        }, err => {
          this.toastr.error(err, 'Error', {closeButton: true});
        })
      );
    }
    subtopic.isEdit = !subtopic.isEdit;
  }

  deleteSubTopic(topic, subtopic, index) {
    if (!subtopic.id) {
      topic.children.splice(index, 1);
    } else {
      this.subscriptionList.push(
        this.syllabusService.deleteTopic(subtopic.id).subscribe(data => {
          this.getCourseContent();
        }, err => {
          this.toastr.error(err, 'Error', { closeButton: true });
        })
      );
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
    if (topic.isEdit) {

      if (!topic.contentName) {
        this.toastr.error('Title is Required', 'Error', { closeButton: true });
        return;
      }

      if (!topic.id) {
        const mco = this.getMaxCOntentOrder();
        topic.contentOrder = mco;
      }
      this.subscriptionList.push(
        this.syllabusService.createOrUpdateTopicsForCourse([topic], this.selectedCourse.id).subscribe(data => {
          this.getCourseContent();
        }, err => {
          this.toastr.error(err, 'Error', { closeButton: true });
        })
      );
    }
    topic.isEdit = !topic.isEdit;
  }

  getCourseContent() {
    this.subscriptionList.push(
      this.syllabusService.getAllCourseContentByCourseId(this.selectedCourse.id).subscribe(courseContent => {
        this.courseContentRaw = courseContent;
        this.modifyCC();
      })
    );
  }

  updatePublishStatus(publish: boolean) {
    const selectedCourseId = this.selectedCourse.id;
    this.subscriptionList.push(
      this.syllabusService.getCourse(selectedCourseId).subscribe(course => {
        course['contentPublished'] = publish;

        const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
          width: '400px',
          data: publish ? 'Once published course cannot be edited.'
            : 'Unpublishing a course and deleting content may cause lose of syllabus tracking data.',
        });
        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            const subTopicsToSave = this.createSubtopicIfNoneExists();
            if (publish && subTopicsToSave.length > 0) {
              forkJoin(subTopicsToSave).subscribe(() => {
                this.publishUnPublishCourse(course, publish);
              });
            } else {
              this.publishUnPublishCourse(course, publish);
            }
          }
        });
      })
    );
  }

  publishUnPublishCourse(course, publish) {
    this.subscriptionList.push(
      this.subjectService.updateCourse(course).subscribe(updatedCourse => {
        this.toastr.success('Course has been ' + (publish ? 'published' : 'unpublished'), 'Success', { closeButton: true });
        this.selectedCourse = updatedCourse;
        const courseIndex = this.courseList.findIndex(c => c.id === this.selectedCourse.id);
        this.courseList[courseIndex] = this.selectedCourse;

        this.getCourseContent();
      })
    );
  }

  createSubtopicIfNoneExists() {
    const observables = [];
      for (const topic of this.modifiedCC) {
        if (topic.children.length === 0) {
          const subtopic = {
            parentContentId: topic.parent.id,
            contentName: topic.parent.contentName,
            description: topic.parent.description,
            contentOrder: 1,
            courseId: topic.parent.courseId,
          };

          observables.push(this.syllabusService.createOrUpdateTopicsForCourse([subtopic], this.selectedCourse.id));
        }
      }
      return observables;
  }

  handleSpaceBar(event) {
    if (event.keyCode === 32 || event.key === ' ') {
      event.stopPropagation();
    }
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }

}
