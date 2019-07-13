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
  selectedMasterSubject = '';
  selectedGrade = '';
  selectedStandardId = '';
  selectedEventId = '';

  isTeachingStaff = false;
  /***Courses that teacher has access***/
  teacherCourseIds = [];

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
      if (res) {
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
    this.selectedMasterSubject = courseObj.course.masterSubject;
  }

  closeGradeDetails() {
    this.isGradeDetails = false;
    this.isLoading = false;
    this.selectedGrade = '';
    this.selectedEventId = '';
    this.selectedCourseLabel = '';
    this.selectedCourse = '';
    this.selectedMasterSubject = '';
    this.selectedStandardId = '';
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
