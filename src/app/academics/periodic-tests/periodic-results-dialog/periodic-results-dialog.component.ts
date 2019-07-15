import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { ToastrService } from 'ngx-toastr';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { forkJoin, Subscription } from 'rxjs';
import { StudentService } from 'src/app/_service/student.service';
import { ExamService } from 'src/app/_service/exam.service';
import { SyllabusService } from 'src/app/_service/syllabus.service';
import { SettingsService } from 'src/app/_service/settings.service';
import { GlobalService } from 'src/app/_service/global.service';
import { ConfirmPopupService } from 'src/app/shared/confirm-popup/confirm-popup.service';
import * as moment from 'moment';

@Component({
  selector: 'periodic-results-dialog',
  templateUrl: 'periodic-results-dialog.component.html',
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
export class PeriodicResultsDialogComponent implements OnInit, OnDestroy {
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
  selectedFullMarks = 0;
  selectedCourseLabel = '';
  selectedCourse = '';
  selectedMasterSubject = '';
  selectedGrade = '';
  selectedStandardId = '';
  selectedEventId = '';
  isMarksEdit = false;

  isStudentsAvailable = false;
  studentList = [];
  studentIdsWithMarksAndCourses = {};

  isTeachingStaff = false;
  /***Courses that teacher has access***/
  teacherCourseIds = [];
  subscriptionList: Subscription[] = [];

  constructor(
    public dialogRef: MatDialogRef<PeriodicResultsDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    private syllabusService: SyllabusService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    private studentService: StudentService,
    private confirmPopupService: ConfirmPopupService,
    @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  ngOnInit() {
    this.isView = this.data.isView;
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
        this.subscriptionList.push(
          this.confirmPopupService.confirmDelete.subscribe((d) => {
            this.confirmPublishExamMarks(d.grade, d.eventId);
          }),
        );
      }
    });
  }

  dateSelected(date) {
    this.selectedDate = date;
    this.updateTestCourseDetails();
  }

  publishExamMarks(grade, test) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit(
      {data: {grade: grade, eventId: test.id},
        completeMessage: `Do you want to publish marks for ${this.periodicTest.name}`,
        popUpHeader: 'Publish Marks'});
  }

  // @TODO change this based on periodic test publish
  confirmPublishExamMarks(grade, eventId) {
    this.examService.publishExamMarksForSlotsByGradeAndExamId(grade, eventId).subscribe(res => {
      this.toastr.success(`Exam marks published for grade: ${grade}`, 'Success', { closeButton: true });
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  updateTestCourseDetails() {
    this.periodicTestMasterSubject = [];
    this.gradesWithMasterSubjects = {};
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
                doesAllStudentMarksExistForPeriodicTest: res.doesAllStudentMarksExistForPeriodicTest,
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
    this.selectedFullMarks = courseObj.fullMarks;
    this.selectedCourseLabel = `${courseObj.course.courseCode} (${courseObj.course.masterSubject})`;
    this.selectedCourse = courseObj.course.courseCode;
    this.selectedMasterSubject = courseObj.course.masterSubject;
    this.updateSectionsList();
  }

  updateSectionsList() {
    this.selectedGradeStandards = this.standardsList.filter(standard => standard.grade === this.selectedGrade);
  }

  selectedStandard(sectionId) {
    this.selectedStandardId = sectionId;
    this.isLoading = true;
    this.isMarksEdit = false;
    this.populateStudentList();
  }

  populateStudentList() {
    this.isStudentsAvailable = false;
    this.studentList = [];
    this.studentIdsWithMarksAndCourses = {};
    const requests = [this.studentService.getStudentByStandardId(this.selectedStandardId)];
    requests.push(this.examService.getStudentMarksByEventId(this.selectedEventId));
    forkJoin(requests).subscribe(([res1, res2]) => {
      if (res1) {
        this.isStudentsAvailable = res1.length === 0 ? true : false;
        this.studentList = res1;
        for (const student of this.studentList) {
          this.studentIdsWithMarksAndCourses[student.id] = {
            student: student,
          };
        }
      } else {
        this.isStudentsAvailable = false;
      }
      if (res2) {
        for (const d of res2) {
          if (this.studentIdsWithMarksAndCourses[d.studentId]) {
            this.studentIdsWithMarksAndCourses[d.studentId].marks = d.marks;
            this.studentIdsWithMarksAndCourses[d.studentId].studentMarksId = d.id;
          }
        }
      }
      this.isLoading = false;
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
      this.closeGradeDetails();
    });
  }

  saveCourseMarks() {
    const studentsMarksObj = [];
    const students = Object.keys(this.studentIdsWithMarksAndCourses);
    const fullMarks = this.selectedFullMarks;
    let hasError = false;
    for (const studentId of students) {
      const studentMarksObj = this.getStudentMarksObj(studentId);
      if (studentMarksObj) {
        if (studentMarksObj.marks <= fullMarks) {
          studentsMarksObj.push(studentMarksObj);
        } else {
          this.toastr.error(`Maximum marks for ${this.selectedCourseLabel} is ${fullMarks}`, 'Error', { closeButton: true });
          hasError = true;
          break;
        }
      }
    }
    if (!hasError && studentsMarksObj.length > 0) {
      this.examService.createStudentMarksForTestOrAssignment(studentsMarksObj, this.selectedEventId).subscribe((res) => {
        this.toastr.success(`Exam marks updated`, 'Success', { closeButton: true });
        this.isMarksEdit = false;
        this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((data) => {
          this.periodicTest = data;
          this.updateTestCourseDetails();
        });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

  getStudentMarksObj(studentId) {
    if (this.studentIdsWithMarksAndCourses[studentId].marks ||
      this.studentIdsWithMarksAndCourses[studentId].marks === 0) {
      return {
        studentId: studentId,
        marks: this.studentIdsWithMarksAndCourses[studentId].marks,
        periodicTestCourseDetailsDTO: {
          id: this.selectedEventId
        },
        id: this.studentIdsWithMarksAndCourses[studentId].studentMarksId,
      };
    }
    return null;
  }

  closeGradeDetails() {
    this.isGradeDetails = false;
    this.isLoading = false;
    this.selectedGrade = '';
    this.selectedEventId = '';
    this.selectedCourseLabel = '';
    this.selectedFullMarks = 0;
    this.selectedCourse = '';
    this.selectedMasterSubject = '';
    this.selectedStandardId = '';
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
