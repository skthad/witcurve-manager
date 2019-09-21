import {Component, Inject, OnInit} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { ToastrService } from 'ngx-toastr';
import { ExamService } from '../../../../_service/exam.service';
import { SyllabusService } from '../../../../_service/syllabus.service';
import { forkJoin } from 'rxjs';
import { SettingsService } from '../../../../_service/settings.service';
import { GlobalService } from '../../../../_service/global.service';

@Component({
  selector: 'exam-syllabus-dialog',
  templateUrl: 'exam-syllabus-dialog.component.html',
  styles: [`
    .exam-course-details-div .header {
      padding: 10px;
    }
    .grade-course-div {
      padding: 5px;
      position: relative;
    }
    .already-added-syllabus {
      position: absolute;
      top: 3px;
      right: 3px;
      border-bottom: 1px solid #efefef;
    }
    .edit-exam-topics-div {
      margin-top: 10px;
      margin-bottom: 10px;
    }
    .course-content-label {
      border: 1px solid black;
      border-radius: 20px;
      padding: 5px 7px;
      margin-right: 5px;
      margin-bottom: 5px;
    }
    th {
      text-align: center;
    }
    td {
      text-align: center;
      padding: 0;
      vertical-align: middle;
    }
    .grade-course-empty-div {
      background-color: #efefef;
    }
  `]
})
export class ExamSyllabusDialogComponent implements OnInit {
  exam;
  isView;
  examId;
  examGrades = [];
  /***All the master subjects in exam***/
  examMasterSubject = [];
  examMasterSubjectDisplayNames = {};

  /***Master subjects with courses for a grade***/
  /***
   {
      III: {Mathematics: [{course: courseObj1, ecdId: id}, {course: courseObj2, ecdId: id2}]}
   }
   ***/
  gradesWithMasterSubjects = {};
  isCourseDetails = false;
  selectedCourseLabel = '';
  selectedGrade = '';
  selectedEcdId = '';

  /***parentCourseContentId: {courseContentObj: {}, children: []}***/
  courseContentObj = {};
  /***id: courseContent***/
  allCourseContents = {};
  parentCourseContentIds = [];
  courseContentLabelsForExam = [];

  /***Final object used for save***/
  courseSyllabus = {
    topics: [],
    description: ''
  };
  isTeachingStaff = false;
  /***Courses that teacher has access***/
  teacherCourseIds = [];

  constructor(
    public dialogRef: MatDialogRef<ExamSyllabusDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    private syllabusService: SyllabusService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  ngOnInit() {
    this.isView = this.data.isView;
    this.isTeachingStaff = this.data.isTeachingStaff;
    this.exam = this.data.exam;
    this.examId = this.exam.id;
    if (this.isTeachingStaff) {
      this.examGrades = this.globalService.returnCommonElementsFromArrays(this.exam.grades, this.data.staffGrades);
      for (const standardId of Object.keys(this.data.standardCourseMap)) {
        const standardCourse = this.data.standardCourseMap[standardId];
        for (const course of standardCourse) {
          if (!this.teacherCourseIds.includes(course.id)) {
            this.teacherCourseIds.push(course.id);
          }
        }

      }
    } else {
      this.examGrades = this.exam.grades;
    }
    this.getExamCourseDetails();
  }


  getExamCourseDetails() {
    this.examMasterSubject = [];
    this.examMasterSubjectDisplayNames = {};
    for (const grade of this.examGrades) {
      this.gradesWithMasterSubjects[grade] = {};
    }
    this.examService.getExamCourseDetailsByExamId(this.examId).subscribe(
      res => {
        if (res) {
          for (const ecd of res) {
            if (this.gradesWithMasterSubjects[ecd.gsd.grade]) {
              const masterSubject = ecd.course.masterSubject.trim();
              if (!this.examMasterSubject.includes(masterSubject)) {
                this.examMasterSubjectDisplayNames[masterSubject] = ecd.course.masterSubject;
                /***If admin all masterSubjects are added***/
                if (!this.isTeachingStaff) {
                  this.examMasterSubject.push(masterSubject);
                } else {
                  /***If teachers checking masterSubjects from teacher standardMap***/
                  if (this.teacherCourseIds.includes(ecd.course.id)) {
                    this.examMasterSubject.push(masterSubject);
                  }
                }
              }
              if (!this.isTeachingStaff || (this.isTeachingStaff && this.teacherCourseIds.includes(ecd.course.id))) {
                if (!this.gradesWithMasterSubjects[ecd.gsd.grade][masterSubject]) {
                  this.gradesWithMasterSubjects[ecd.gsd.grade][masterSubject] = [];
                }
                this.gradesWithMasterSubjects[ecd.gsd.grade][masterSubject].push(
                  {
                    course: {...ecd.course},
                    ecdId: ecd.id,
                    gsd: {...ecd.gsd},
                    description: ecd.description,
                    courseContentAttached: ecd.courseContentAttached
                  });
              }
            }
          }
        }
      },
      err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
  }

  openCourseDetails(courseObj) {
    this.isCourseDetails = true;
    const requests = [];
    this.selectedGrade = courseObj.gsd.grade;
    this.selectedEcdId = courseObj.ecdId;
    this.selectedCourseLabel = `${courseObj.course.courseCode} (${courseObj.course.displayName})`;
    this.courseSyllabus.description = courseObj.description;
    requests.push(this.syllabusService.getCourseContentsByCourseForATeacher(courseObj.course.id));
    requests.push(this.syllabusService.getCourseContentsByEcdId(courseObj.ecdId));
    forkJoin(requests).subscribe(([courseContents, existingCourseContents]) => {
      /*
      Check here for not showing syllabus contents
      */
      this.updateCourseContentObj(courseContents);
      for (const existingCourseContent of existingCourseContents) {
        this.courseSyllabus.topics.push(existingCourseContent.id);
      }
      if (this.isView) {
        this.updateCourseContentLabels(this.courseSyllabus.topics);
      }

    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
      this.closeCourseDetails();
    });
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

  updateCourseContentLabels(courseContentIds) {
    if (courseContentIds) {
      this.courseContentLabelsForExam = [];
      for (const id of courseContentIds) {
        if (this.allCourseContents[id]) {
          const content = this.allCourseContents[id];
          this.courseContentLabelsForExam.push(`${content.index}) ${content.contentName}`);
        }
      }
    }
  }

  getParentCourseLabel(parentContentId) {
    return this.courseContentObj[parentContentId].courseContent.index + ') ' +
      this.courseContentObj[parentContentId].courseContent.contentName;
  }

  removeSelectedCourse(id) {
    const t = this.globalService.copyObj(this.courseSyllabus.topics);
    if (t.includes(id)) {
      const index = t.indexOf(id);
      t.splice(index, 1);
      this.courseSyllabus.topics = t;
    }
  }

  saveCourseDetails() {
    if (this.courseSyllabus.topics.length > 0) {
      const obj = [];
      for (const id of this.courseSyllabus.topics) {
        obj.push({
          ecdId: this.selectedEcdId,
          courseContent: {id}
        });
      }
      this.settingsService.unlinkCourseContentsByEcdId(this.selectedEcdId).subscribe((data) => {
        this.settingsService.linkCourseContenttoEcd(obj, this.selectedEcdId).subscribe((d) => {
          this.getExamCourseDetails();
          this.closeCourseDetails();
        }, err => {
          this.toastr.error(err, 'Error', { closeButton: true });
        });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
    // @TODO add call for ecd description
  }

  closeCourseDetails() {
    this.isCourseDetails = false;

    this.selectedGrade = '';
    this.selectedEcdId = '';
    this.selectedCourseLabel = '';
    this.courseSyllabus = {
      topics: [],
      description: ''
    };
    this.courseContentObj = {};
    this.allCourseContents = {};
    this.parentCourseContentIds = [];
    this.courseContentLabelsForExam = [];
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
