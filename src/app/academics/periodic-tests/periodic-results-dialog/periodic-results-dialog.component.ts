import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { ToastrService } from 'ngx-toastr';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { forkJoin, Subscription } from 'rxjs';
import { StudentService } from 'src/app/_service/student.service';
import { ExamService } from 'src/app/_service/exam.service';
import { SyllabusService } from 'src/app/_service/syllabus.service';
import { SettingsService } from 'src/app/_service/settings.service';
import { GlobalService } from 'src/app/_service/global.service';
import * as moment from 'moment';
import {StaffService} from '../../../_service/staff.service';

@Component({
  selector: 'periodic-results-dialog',
  templateUrl: 'periodic-results-dialog.component.html',
  styles: [`
    .exam-grades-div .header {
      padding: 10px;
    }
    .selected-date {
      border: 1px solid black;
      padding: 3px 5px;
      display: inline-block;
      border-radius: 25px;
      margin-right: 10px;
      margin-bottom: 7px;
      font-size: 12px;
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
  periodicTestMasterSubjectDisplayNames = {};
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
  selectedCourseId = '';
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
  teacherVisibleDates = [];

  testReportManualEntryDetails = [];
  constructor(
    public dialogRef: MatDialogRef<PeriodicResultsDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    private staffService: StaffService,
    private syllabusService: SyllabusService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    private studentService: StudentService,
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
        this.updateTeachersVisibleDates();
      } else {
        this.periodicTestGrades = this.test.grades;
        this.globalService.getStandardListForSchoolInfo().subscribe((standardsList) => {
          this.standardsList = standardsList;
        });
      }
    });
    this.staffService.getReportCardDesignByPeriodicTest(this.periodicTestBindingId).subscribe((res) => {
      // @ts-ignore
      if (res && res.length > 0) {
        // @ts-ignore
        res.forEach((data) => {
          if (data.fieldType === 'MANUAL_ENTRY') {
            data.isEdit = false;
            this.testReportManualEntryDetails.push(data);
          }
        });
      }
    });
  }

  // To check which dates has the courses that this teacher is teaching
  updateTeachersVisibleDates() {
    this.teacherVisibleDates = [];
    for (const res of this.periodicTest) {
      if (res && res.course && !this.teacherVisibleDates.includes(res.date) && this.periodicTestGrades.includes(res.grade)) {
        if (this.teacherCourseIds.includes(res.course.id)) {
          this.teacherVisibleDates.push(res.date);
        }
      }
    }
  }

  dateSelected(date) {
    this.selectedDate = date;
    this.updateTestCourseDetails();
  }

  updateTestCourseDetails() {
    this.periodicTestMasterSubject = [];
    this.periodicTestMasterSubjectDisplayNames = {};
    this.gradesWithMasterSubjects = {};
    for (const grade of this.periodicTestGrades) {
      this.gradesWithMasterSubjects[grade] = {};
    }
    for (const res of this.periodicTest) {
      if (res) {
        if (this.selectedDate === res.date && this.gradesWithMasterSubjects[res.grade] && res.course) {
          const masterSubject = res.course.masterSubject.trim();
          if (!this.periodicTestMasterSubject.includes(masterSubject)) {
            this.periodicTestMasterSubjectDisplayNames[masterSubject] = res.course.masterSubject;
            /***If admin all masterSubjects are added***/
            if (!this.isTeachingStaff) {
              this.periodicTestMasterSubject.push(masterSubject);
            } else {
              /***If teachers checking masterSubjects from teacher standardMap***/
              if (this.teacherCourseIds.includes(res.course.id)) {
                this.periodicTestMasterSubject.push(masterSubject);
              }
            }
          }
          if (!this.isTeachingStaff || (this.isTeachingStaff && this.teacherCourseIds.includes(res.course.id))) {
            if (!this.gradesWithMasterSubjects[res.grade][masterSubject]) {
              this.gradesWithMasterSubjects[res.grade][masterSubject] = [];
            }
            this.gradesWithMasterSubjects[res.grade][masterSubject].push(
              {
                course: {...res.course},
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
    return new Date(moment().format('YYYY-MM-DD')).getTime() < new Date(date).getTime();
  }

  openGradeDetails(courseObj) {
    this.isGradeDetails = true;
    this.selectedGrade = courseObj.grade;
    this.selectedEventId = courseObj.id;
    this.selectedFullMarks = courseObj.fullMarks;
    this.selectedCourseLabel = `${courseObj.course.courseCode} (${courseObj.course.displayName})`;
    this.selectedCourse = courseObj.course.courseCode;
    this.selectedCourseId = courseObj.course.id;
    this.selectedMasterSubject = courseObj.course.displayName;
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
    const requests = [this.studentService.getStudentByStandardIdAndCourseId(this.selectedStandardId, this.selectedCourseId)];
    requests.push(this.examService.getStudentMarksByEventId(this.selectedEventId));
    for (const de of this.testReportManualEntryDetails) {
      requests.push(this.examService.getStudentMarksByEventIdAndRcdId(
        this.selectedEventId, de.id));
    }
    forkJoin(requests).subscribe((res) => {
      if (res[0]) {
        this.isStudentsAvailable = res[0].length === 0;
        this.studentList = res[0];
        for (const student of this.studentList) {
          this.studentIdsWithMarksAndCourses[student.id] = {
            student: student,
          };
          for (const de of this.testReportManualEntryDetails) {
            this.studentIdsWithMarksAndCourses[student.id][`rcdId${de.id}`] = {};
          }
        }
      } else {
        this.isStudentsAvailable = false;
      }
      if (res[1]) {
        for (const d of res[1]) {
          if (this.studentIdsWithMarksAndCourses[d.studentId]) {
            this.studentIdsWithMarksAndCourses[d.studentId].marks = d.marks !== -1 ? d.marks : null;
            /**Added to check marks are removed while editing***/
            this.studentIdsWithMarksAndCourses[d.studentId].marksCopy = d.marks !== -1 ? d.marks : null;
            this.studentIdsWithMarksAndCourses[d.studentId].studentMarksId = d.id;
          }
        }
      }
      let index = 1;
      for (const de of this.testReportManualEntryDetails) {
        index++;
        for (const d of res[index]) {
          this.studentIdsWithMarksAndCourses[d.studentId][`rcdId${de.id}`].marks = d.marks !== -1 ? d.marks : null;
          /**Added to check marks are removed while editing***/
          this.studentIdsWithMarksAndCourses[d.studentId][`rcdId${de.id}`].marksCopy = d.marks !== -1 ? d.marks : null;
          this.studentIdsWithMarksAndCourses[d.studentId][`rcdId${de.id}`].studentMarksId = d.id;
        }
      }
      this.isLoading = false;
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
      this.closeGradeDetails();
    });
  }

  /*
  * data is element of testReportManualEntryDetails array
  * */
  saveCourseManualMarks(data) {
    const studentsMarksObj = [];
    const students = Object.keys(this.studentIdsWithMarksAndCourses);
    const fullMarks = data.marks;
    let hasError = false;
    for (const studentId of students) {
      const studentMarksObj = this.getManualFieldStudentMarksObj(studentId, data.id);
      if (studentMarksObj) {
        if (studentMarksObj.marks <= fullMarks) {
          studentsMarksObj.push(studentMarksObj);
        } else {
          this.toastr.error(`Maximum marks for ${data.name} is ${fullMarks}`, 'Error', { closeButton: true });
          hasError = true;
          break;
        }
      }
    }
    if (!hasError && studentsMarksObj.length > 0) {
      this.examService.createStudentMarksForTestManualFields(studentsMarksObj, this.selectedEventId, data.id).subscribe(() => {
        this.toastr.success(`Exam marks updated`, 'Success', { closeButton: true });
        data.isEdit = false;
        this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((res) => {
          this.periodicTest = res;
          this.updateTestCourseDetails();
        });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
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
      this.studentIdsWithMarksAndCourses[studentId].marks === 0 ||
      (this.studentIdsWithMarksAndCourses[studentId].marks === null &&
        (this.studentIdsWithMarksAndCourses[studentId].marksCopy ||
        this.studentIdsWithMarksAndCourses[studentId].marksCopy === 0))) {
      return {
        studentId: studentId,
        marks: this.studentIdsWithMarksAndCourses[studentId].marks !== null ? this.studentIdsWithMarksAndCourses[studentId].marks : -1,
        periodicTestCourseDetailsDTO: {
          id: this.selectedEventId
        },
        id: this.studentIdsWithMarksAndCourses[studentId].studentMarksId,
      };
    }
    return null;
  }

  getManualFieldStudentMarksObj(studentId, rcdId) {
    if (this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marks ||
      this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marks === 0 ||
      (this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marks === null &&
        (this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marksCopy ||
          this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marksCopy === 0))) {
      return {
        studentId: studentId,
        marks: this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marks !== null ?
          this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marks : -1,
        periodicTestCourseDetailsDTO: {
          id: this.selectedEventId
        },
        id: this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].studentMarksId,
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
    this.selectedCourseId = '';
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
