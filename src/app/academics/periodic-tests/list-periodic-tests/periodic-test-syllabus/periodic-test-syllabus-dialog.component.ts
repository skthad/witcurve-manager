import {Component, Inject, OnInit} from '@angular/core';
import * as moment from 'moment';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ToastrService} from 'ngx-toastr';
import {ExamService} from '../../../../_service/exam.service';
import {SyllabusService} from '../../../../_service/syllabus.service';
import {SettingsService} from '../../../../_service/settings.service';
import {GlobalService} from '../../../../_service/global.service';
import {StudentService} from '../../../../_service/student.service';
import {ConfirmPopupService} from '../../../../shared/confirm-popup/confirm-popup.service';

@Component({
  selector: 'app-periodic-tests-syllabus',
  templateUrl: './periodic-test-syllabus-dialog.component.html',
  styles: [`
    .exam-grades-div .header {
      padding: 10px;
    }
    .selected-date {
      border: 1px solid black;
      padding: 5px 10px;
      display: inline-block;
      border-radius: 25px;
      margin-right: 10px;
      margin-bottom: 7px;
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
export class PeriodicTestSyllabusDialogComponent implements OnInit {
  test;
  periodicTest;
  isView;
  periodicTestBindingId;
  periodicTestGrades = [];
  /***All the master subjects in periodicTest***/
  periodicTestMasterSubject = [];
  standardsList = [];
  selectedGradeStandards = [];
  moment = moment;
  topics = [];

  /***Master subjects with courses for a grade***/
  /***
   {
      III: {Mathematics: [{course: courseObj1, ecdId: id}, {course: courseObj2, ecdId: id2}]}
   }
   ***/
  gradesWithMasterSubjects = {};
  isLoading = false;
  isGradeDetails = false;
  selectedDate = 0;
  selectedCourseLabel = '';
  selectedCourse = '';
  selectedCourseId = '';
  selectedMasterSubject = '';
  selectedGrade = '';
  selectedStandardId = '';
  selectedEventId = '';

  isTeachingStaff = false;
  /***Courses that teacher has access***/
  teacherCourseIds = [];
  /***parentCourseContentId: {courseContentObj: {}, children: []}***/
  courseContentObj = {};
  /***id: courseContent***/
  allCourseContents = {};
  parentCourseContentIds = [];
  courseContentLabelsForEditTest = [];

  constructor(
    public dialogRef: MatDialogRef<PeriodicTestSyllabusDialogComponent>,
    private toastr: ToastrService,
    private syllabusService: SyllabusService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    private studentService: StudentService,
    private confirmPopupService: ConfirmPopupService,
    @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  ngOnInit() {
    this.isTeachingStaff = this.data.isTeachingStaff;
    this.test = this.data.test;
    this.periodicTestBindingId = this.test.bindingId;
    this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((data) => {
      this.periodicTest = data;
      if (this.isTeachingStaff) {
        this.periodicTestGrades = this.globalService.returnCommonElementsFromArrays(this.test.grades, this.data.staffGrades);
        for (const standardId of Object.keys(this.data.standardCourseMap)) {
          const standardCourse = this.data.standardCourseMap[standardId];
          for (const course of standardCourse) {
            if (!this.teacherCourseIds.includes(course.id)) {
              this.teacherCourseIds.push(course.id);
            }
          }
        }
        this.standardsList = this.data.staffStandards;
      } else {
        this.periodicTestGrades = this.test.grades;
        this.globalService.getStandardListForSchoolInfo().subscribe((standardsList) => {
          this.standardsList = standardsList;
        });
      }
    });
  }

  dateSelected(date) {
    this.selectedDate = date;
    this.updateTestCourseDetails();
  }

  updateTestCourseDetails() {
    this.periodicTestMasterSubject = [];
    for (const grade of this.periodicTestGrades) {
      this.gradesWithMasterSubjects[grade] = {};
    }
    for (const res of this.periodicTest) {
      if (res && res.courseTeacher) {
        if (this.selectedDate === res.date && this.gradesWithMasterSubjects[res.grade]) {
          const masterSubject = res.courseTeacher.course.masterSubject.trim();
          if (!this.periodicTestMasterSubject.includes(masterSubject)) {
            /***If admin all masterSubjects are added***/
            if (!this.isTeachingStaff) {
              this.periodicTestMasterSubject.push(masterSubject);
            } else {
              /***If teachers checking masterSubjects from teacher standardMap***/
              if (this.teacherCourseIds.includes(res.courseTeacher.course.id)) {
                this.periodicTestMasterSubject.push(masterSubject);
              }
            }
          }
          if (!this.isTeachingStaff || (this.isTeachingStaff && this.teacherCourseIds.includes(res.courseTeacher.course.id))) {
            if (!this.gradesWithMasterSubjects[res.grade][masterSubject]) {
              this.gradesWithMasterSubjects[res.grade][masterSubject] = [];
            }
            this.gradesWithMasterSubjects[res.grade][masterSubject].push(
              {
                course: {...res.courseTeacher.course},
                id: res.id,
                fullMarks: res.fullMarks,
                description: res.description,
                doesStudentMarksExist: res.doesStudentMarksExist,
                grade: res.grade,
              });
          }
        }
      }
    }
  }

  isDateAfterToday(date) {
    return new Date(moment().format('YYYY-MM-DD')).getTime() <= new Date(date).getTime();
  }

  openGradeDetails(courseObj) {
    this.isGradeDetails = true;
    this.selectedGrade = courseObj.grade;
    this.selectedEventId = courseObj.id;
    this.selectedCourseLabel = `${courseObj.course.courseCode} (${courseObj.course.masterSubject})`;
    this.selectedCourse = courseObj.course.courseCode;
    this.selectedCourseId = courseObj.course.id;
    this.selectedMasterSubject = courseObj.course.masterSubject;
    this.updateCourseDetails();
  }

  closeGradeDetails() {
    this.isGradeDetails = false;
    this.isLoading = false;
    this.selectedGrade = '';
    this.selectedEventId = '';
    this.selectedCourseLabel = '';
    this.selectedCourse = '';
    this.selectedCourseId = '';
    this.selectedMasterSubject = '';
    this.selectedStandardId = '';
    this.allCourseContents = {};
    this.courseContentObj = {};
    this.parentCourseContentIds = [];
    this.topics = [];
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }

  updateCourseDetails() {
    this.settingsService.getEvent(this.selectedEventId).subscribe((data) => {
      console.log(data);
      this.topics = data.courseContentIds ? data.courseContentIds : [];
        this.syllabusService.getCourseContentsByCourseForATeacher(this.selectedCourseId).subscribe((res) => {
        this.updateCourseContentObj(res);
      });
    });
  }

  getCourseContentIds() {
    return Object.keys(this.allCourseContents);
  }

  updateCourseContentObj(data) {
    this.allCourseContents = {};
    this.courseContentObj = {};
    this.parentCourseContentIds = [];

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

  removeSelectedCourse(id) {
    const t = this.globalService.copyObj(this.topics);
    if (t.includes(id)) {
      const index = t.indexOf(id);
      t.splice(index, 1);
      this.topics = t;
    }
  }

  saveCourses() {
    const courseContents = [];
    for (const courseContent of this.topics) {
      courseContents.push({
        eventId: this.selectedEventId,
        courseContent: {
          id: courseContent
        }
      });
    }
    this.settingsService.unlinkCourseContent(this.selectedEventId).subscribe((res) => {
      if (courseContents.length > 0) {
        this.settingsService.linkCourseContent(courseContents, this.selectedEventId).subscribe((d) => {
          this.toastr.success(`Successfully added syllabus for ${this.selectedCourseLabel}`, 'Success', {closeButton: true});
          this.closeGradeDetails();
        }, (err) => {
          this.toastr.error(err, 'Error', {closeButton: true});
        });
      } else {
        this.toastr.success(`Successfully updated syllabus for ${this.selectedCourseLabel}`, 'Success', {closeButton: true});
        this.closeGradeDetails();
      }
    }, (err) => {
      this.toastr.error(err, 'Error', {closeButton: true});
    });
  }
}
