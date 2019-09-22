import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { ToastrService } from 'ngx-toastr';
import { ExamService } from '../../../_service/exam.service';
import { SyllabusService } from '../../../_service/syllabus.service';
import { SettingsService } from '../../../_service/settings.service';
import { GlobalService } from '../../../_service/global.service';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { forkJoin, Subscription } from 'rxjs';
import { StudentService } from 'src/app/_service/student.service';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';

@Component({
  selector: 'results-dialog',
  templateUrl: 'results-dialog.component.html',
  styles: [`
    .exam-grades-div .header {
      padding: 10px;
    }
    .grade-course-div {
      padding: 5px;
      position: relative;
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
export class ResultsDialogComponent implements OnInit, OnDestroy {
  exam;
  isView;
  examId;
  examGrades = [];
  /***All the master subjects in exam***/
  examMasterSubject = [];
  examMasterSubjectDisplayNames = {};
  standardsList = [];
  selectedGradeStandards = [];

  /***Master subjects with courses for a grade***/
  /***
   {
      III: {Mathematics: [{course: courseObj1, ecdId: id}, {course: courseObj2, ecdId: id2}]}
   }
   ***/
  gradesWithMasterSubjects = {};
  isLoading = false;
  isGradeDetails = false;
  selectedFullMarks = 0;
  selectedCourseLabel = '';
  selectedCourse = '';
  selectedCourseId = '';
  selectedMasterSubject = '';
  selectedGrade = '';
  selectedStandardId = '';
  selectedEcdId = '';
  isMarksEdit = false;

  isStudentsAvailable = false;
  studentList = [];
  studentIdsWithMarksAndCourses = {};

  isTeachingStaff = false;
  /***Courses that teacher has access***/
  teacherCourseIds = [];
  subscriptionList: Subscription[] = [];

  examReportManualEntryDetails = [];
  constructor(
    public dialogRef: MatDialogRef<ResultsDialogComponent>,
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
    this.exam = this.data.exam;
    this.examId = this.exam.id;
    this.subscriptionList = [];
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
      this.standardsList = this.data.staffStandards;
    } else {
      this.examGrades = this.exam.grades;
      this.globalService.getStandardListForSchoolInfo().subscribe((standardsList) => {
        this.standardsList = standardsList;
      });
      this.subscriptionList.push(
        this.confirmPopupService.confirmDelete.subscribe((data) => {
          this.confirmPublishExamMarks(data.id);
        }),
      );
    }
    this.getExamCourseDetails();
  }

  publishExamMarks(grade) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit(
      {data: {id: grade},
        completeMessage: `Do you want to publish marks for ${this.exam.name}`,
        popUpHeader: 'Publish Marks'});
  }

  confirmPublishExamMarks(grade) {
    this.examService.publishExamMarksForSlotsByGradeAndExamId(grade, this.examId).subscribe(res => {
      this.toastr.success(`Exam marks published for grade: ${grade}`, 'Success', { closeButton: true });
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  getExamCourseDetails() {
    this.examMasterSubject = [];
    this.examMasterSubjectDisplayNames = {};
    this.examReportManualEntryDetails = [];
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
                    fullMarks: ecd.fullMarks,
                    gsd: {...ecd.gsd},
                    description: ecd.description,
                    doesAllStudentMarksExist: ecd.doesAllStudentMarksExist
                  });
              }
            }
          }
          console.log(this.examMasterSubjectDisplayNames);
        }
      },
      err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    this.examService.getReportCardDesignByGradeAndExam(this.examId).subscribe((res) => {
      if (res && res.length > 0) {
        res.forEach((data) => {
          if (data.fieldType === 'MANUAL_ENTRY') {
            data.isEdit = false;
            this.examReportManualEntryDetails.push(data);
          }
        });
      }
    });
  }

  openGradeDetails(courseObj) {
    this.isGradeDetails = true;
    this.selectedGrade = courseObj.gsd.grade;
    this.selectedEcdId = courseObj.ecdId;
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
    requests.push(this.examService.getStudentMarksByExamIdEcdIdAndStandardId(this.examId, this.selectedEcdId, this.selectedStandardId));
    for (const de of this.examReportManualEntryDetails) {
      requests.push(this.examService.getStudentMarksByExamIdEcdIdRcdIdAndStandardId(
        this.examId, this.selectedEcdId, de.id, this.selectedStandardId));
    }
    forkJoin(requests).subscribe((res) => {
      if (res[0]) {
        this.isStudentsAvailable = res[0].length === 0;
        this.studentList = res[0];
        for (const student of this.studentList) {
          this.studentIdsWithMarksAndCourses[student.id] = {
            student: student,
          };
          for (const de of this.examReportManualEntryDetails) {
            this.studentIdsWithMarksAndCourses[student.id][`rcdId${de.id}`] = {};
          }
        }
      } else {
        this.isStudentsAvailable = false;
      }
      if (res[1]) {
        for (const d of res[1]) {
          this.studentIdsWithMarksAndCourses[d.studentId].marks = d.marks !== -1 ? d.marks : null;
          /**Added to check marks are removed while editing***/
          this.studentIdsWithMarksAndCourses[d.studentId].marksCopy = d.marks !== -1 ? d.marks : null;
          this.studentIdsWithMarksAndCourses[d.studentId].studentMarksId = d.id;
        }
      }
      let index = 1;
      for (const de of this.examReportManualEntryDetails) {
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
  * data is element of examReportManualEntryDetails array
  * */
  saveStudentManualEntryMarks(data) {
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
      this.examService.createStudentMarksForExamManualFields(studentsMarksObj, this.selectedEcdId, data.id).subscribe((res) => {
        data.isEdit = false;
        this.toastr.success(`${data.name} marks updated`, 'Success', { closeButton: true });
        this.getExamCourseDetails();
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
      this.examService.createStudentMarksForExam(studentsMarksObj, this.selectedEcdId).subscribe((res) => {
        this.isMarksEdit = false;
        this.toastr.success(`Exam marks updated`, 'Success', { closeButton: true });
        this.getExamCourseDetails();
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
        examCourseDetailsDTO: {
          id: this.selectedEcdId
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
        examCourseDetailsDTO: {
          id: this.selectedEcdId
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
    this.selectedEcdId = '';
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
