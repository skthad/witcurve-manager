import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ToastrService} from 'ngx-toastr';
import {ExamService} from '../../../_service/exam.service';
import {SyllabusService} from '../../../_service/syllabus.service';
import {SettingsService} from '../../../_service/settings.service';
import {GlobalService} from '../../../_service/global.service';
import {StudentService} from '../../../_service/student.service';
import {forkJoin} from 'rxjs';

@Component({
  selector: 'app-exam-report-results-dialog',
  templateUrl: './exam-report-results-dialog.component.html',
  styleUrls: ['../../../academics/exam/list-exam/list-exam.component.scss', '../results.scss'],
})
export class ExamReportResultsDialogComponent implements OnInit {
  exam;
  isView;
  examId;
  examGrades = [];
  gradesWithNoReportStructure = [];
  standardsList = [];
  /***{grade: [{standardObject}]}*/
  standardListByGrades = {};

  isTeachingStaff;

  isLoading = false;
  openStandardStudentResultsDetails = false;

  isStudentsAvailable = false;
  studentList = [];
  studentIdsWithMarksAndCourses = {};
  deleteMainStudentMarksIds = [];
  deleteManualEntryStudentMarksIds = [];

  /***Courses that teacher has access***/
  teacherCourseIds = [];
  /***['grade-courseId']***/
  examCourseGradeIds = [];
  /***Contains sections list for grade****/
  /***{grade: {courseId: [array of ecd's with standard obj]}}*/
  examCoursesObject = {};

  /***{grade: [array of non scholastic courses]}***/
  examNonScholasticCoursesWithGrade = {};

  /****{orderNum: examReportDetailsObj}*/
  examReportMainAndManualEntryDetails = {};
  mainAndManualEntryOrderList = [];
  examReportManualEntryDetails = [];
  /***{grade: examReportManualEntryDetails}*/
  examReportManualEntryDetailsWithGrade = {};
  examMainMarksDetailsWithGrade = {};

  selectedEcd;
  selectedNonScholasticCourseDTO;
  selectedCourseLabel = '';
  isMarksEdit = false;
  /***In report card settings main marks can unselected, so checking it with this***/
  isMainResultsSelected = true;
  selectedFullMarks;
  reportCardSettingsAdded = true;

  isNonScholasticCourseSelected = false;

  constructor(
    public dialogRef: MatDialogRef<ExamReportResultsDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    private syllabusService: SyllabusService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    private studentService: StudentService,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit() {
    this.isView = this.data.isView;
    this.isTeachingStaff = this.data.isTeachingStaff;
    this.exam = this.data.exam;
    this.examId = this.exam.id;

    if (this.isTeachingStaff) {
      this.examGrades = this.globalService.returnCommonElementsFromArrays(this.exam.mainGrades, this.data.staffGrades);
      for (const standardId of Object.keys(this.data.standardCourseMap)) {
        const standardCourse = this.data.standardCourseMap[standardId];
        for (const course of standardCourse) {
          if (!this.teacherCourseIds.includes(course.id)) {
            this.teacherCourseIds.push(course.id);
          }
        }
      }
      this.standardsList = this.data.staffStandards;
      this.updateGradesWithNoReportStructure(this.globalService.returnCommonElementsFromArrays(this.exam.grades, this.data.staffGrades));
    } else {
      this.examGrades = this.exam.mainGrades;
      this.globalService.getStandardListForSchoolInfo().subscribe((standardsList) => {
        this.standardsList = standardsList;
      });
      this.updateGradesWithNoReportStructure(this.exam.grades);
    }
    for (const standard of this.standardsList) {
      if (!this.standardListByGrades[standard.grade]) {
        this.standardListByGrades[standard.grade] = [];
      }
      this.standardListByGrades[standard.grade].push({...standard});
    }
    this.getExamCourseDetails();
    this.getExamReportStructure();
  }

  updateGradesWithNoReportStructure(allGrades) {
    this.gradesWithNoReportStructure = [];
    for (const grade of allGrades) {
      if (!this.examGrades.includes(grade)) {
        this.gradesWithNoReportStructure.push(grade);
      }
    }
  }

  getExamReportStructure() {
    const requests = [];
    for (const grade of this.examGrades) {
      requests.push(this.examService.getReportCardDesignByGradeAndExam(this.examId, grade));
    }
    forkJoin(requests).subscribe((res) => {
      this.examGrades.map((grade, index) => {
        this.examReportManualEntryDetailsWithGrade[grade] = [];
        res[index].forEach((data) => {
          if (data.fieldType === 'MANUAL_ENTRY') {
            data.isEdit = false;
            this.examReportManualEntryDetailsWithGrade[grade].push(data);
          } else if (data.fieldType === 'MAIN') {
            this.examMainMarksDetailsWithGrade[grade] = {
              fullMarks: data.marks,
              rcdId: data.id,
              selected: data.selected,
              order: data.order,
              fieldType: 'MAIN',
            };
          } else if (data.fieldType === 'NON_SCHOLASTIC') {
            if (data.courseDTOs && data.courseDTOs.length > 0) {
              if (!this.examNonScholasticCoursesWithGrade[grade]) {
                this.examNonScholasticCoursesWithGrade[grade] = {};
              }
              const standards = this.standardListByGrades[grade];
              data.courseDTOs.map((courseDTO) => {
                if (!this.isTeachingStaff || (this.isTeachingStaff && this.teacherCourseIds.includes(courseDTO.id))) {
                  courseDTO.rcdId = data.id;
                  courseDTO.fullMarks = data.marks;
                  this.examNonScholasticCoursesWithGrade[grade][courseDTO.id] = [];
                  for (const standard of standards) {
                    const cloneCourseDTO = this.globalService.copyObj(courseDTO);
                    cloneCourseDTO['standard'] = this.globalService.copyObj(standard);
                    this.examNonScholasticCoursesWithGrade[grade][courseDTO.id].push(cloneCourseDTO);
                  }
                }
              });
            }
          }
        });
      });
      console.log(this.examCoursesObject);
      console.log(this.examNonScholasticCoursesWithGrade);
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
      this.onCancelClick();
    });
  }

  getExamCourseDetails() {
    this.examCourseGradeIds = [];
    this.examCoursesObject = {};
    this.examService.getExamCourseDetailsByExamId(this.examId).subscribe(
      res => {
        if (res) {
          for (const ecd of res) {
            if (this.examGrades.includes(ecd.gsd.grade) &&
              !this.examCourseGradeIds.includes(`${ecd.gsd.grade}-${ecd.course.id}`) &&
              ecd.course.courseType === 'SCHOLASTIC') {
              this.examCourseGradeIds.push(`${ecd.gsd.grade}-${ecd.course.id}`);
              /***If admin all masterSubjects are added***/
              if (!this.isTeachingStaff) {
                this.addEcdToExamCourseList(ecd);
              } else {
                /***If teachers checking masterSubjects from teacher standardMap***/
                if (this.teacherCourseIds.includes(ecd.course.id)) {
                  this.addEcdToExamCourseList(ecd);
                }
              }
            }
          }
        }
      },
      err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
  }

  addEcdToExamCourseList(ecd) {
    /***standardListByGrades will be varied based on teaching staff***/
    const standards = this.standardListByGrades[ecd.gsd.grade];
    if (!this.examCoursesObject[ecd.gsd.grade]) {
      this.examCoursesObject[ecd.gsd.grade] = {};
    }
    this.examCoursesObject[ecd.gsd.grade][ecd.course.id] = [];
    for (const standard of standards) {
      const cloneEcd = this.globalService.copyObj(ecd);
      cloneEcd['standard'] = this.globalService.copyObj(standard);
      this.examCoursesObject[ecd.gsd.grade][ecd.course.id].push(cloneEcd);
    }
  }

  selectNonScholasticExamCourse(courseDTO) {
    this.isLoading = true;
    this.isNonScholasticCourseSelected = true;
    this.reportCardSettingsAdded = true;
    this.selectedNonScholasticCourseDTO = courseDTO;
    this.selectedCourseLabel = `${courseDTO.displayName} (${courseDTO.courseCode})`;
    this.selectedFullMarks = courseDTO['fullMarks'];
    this.isMarksEdit = false;
    this.openStandardStudentResultsDetails = true;
    this.isStudentsAvailable = false;
    this.studentList = [];
    this.studentIdsWithMarksAndCourses = {};
    const rcdId = courseDTO['rcdId'];
    const requests = [
      this.studentService.getStudentByStandardIdAndCourseId(courseDTO.standard.id, courseDTO.id),
      this.examService.getStudentMarksByExamCourseRcdAndStandardId(this.examId, courseDTO.standard.id, rcdId, courseDTO.id)
    ];
    forkJoin(requests).subscribe((res) => {
      if (res[0]) {
        this.isStudentsAvailable = res[0].length === 0;
        this.studentList = res[0];
        for (const student of this.studentList) {
          this.studentIdsWithMarksAndCourses[student.id] = {
            student: student,
          };
        }
      } else {
        this.isStudentsAvailable = false;
      }
      if (res[1]) {
        for (const d of res[1]) {
          this.studentIdsWithMarksAndCourses[d.studentId].marks = d.courseGrade !== -1 ? d.courseGrade : null;
          /**Added to check marks are removed while editing***/
          this.studentIdsWithMarksAndCourses[d.studentId].marksCopy = d.courseGrade !== -1 ? d.courseGrade : null;
          this.studentIdsWithMarksAndCourses[d.studentId].studentMarksId = d.id;
        }
      }
      this.isLoading = false;
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
      this.closeStandardStudentView();
    });
  }

  selectExamCourse(ecd) {
    this.isLoading = true;
    this.isNonScholasticCourseSelected = false;
    this.reportCardSettingsAdded = true;
    this.selectedEcd = ecd;
    this.selectedCourseLabel = `${ecd.course.displayName} (${ecd.course.courseCode})`;
    this.isMarksEdit = false;
    this.isMainResultsSelected = true;
    this.openStandardStudentResultsDetails = true;
    this.isStudentsAvailable = false;
    this.studentList = [];
    this.deleteMainStudentMarksIds = [];
    this.deleteManualEntryStudentMarksIds = [];
    this.mainAndManualEntryOrderList = [];
    this.examReportMainAndManualEntryDetails = {};
    if (this.examMainMarksDetailsWithGrade[ecd.gsd.grade]) {
      this.isMainResultsSelected = this.examMainMarksDetailsWithGrade[ecd.gsd.grade]['selected'];
      this.selectedFullMarks = this.examMainMarksDetailsWithGrade[ecd.gsd.grade]['fullMarks'];
      if (this.examReportManualEntryDetailsWithGrade[ecd.gsd.grade]) {
        this.examReportManualEntryDetails = this.globalService.copyObj(this.examReportManualEntryDetailsWithGrade[ecd.gsd.grade]);
      } else {
        this.examReportManualEntryDetails = [];
      }
      for (const de of this.examReportManualEntryDetails) {
        this.examReportMainAndManualEntryDetails[de.order] = de;
        if (!this.mainAndManualEntryOrderList.includes(de.order)) {
          this.mainAndManualEntryOrderList.push(de.order);
        }
      }
    } else {
      this.reportCardSettingsAdded = false;
    }
    this.studentIdsWithMarksAndCourses = {};
    if (this.examMainMarksDetailsWithGrade[ecd.gsd.grade]) {
      const mainCourseObj = this.examMainMarksDetailsWithGrade[ecd.gsd.grade];
      this.mainAndManualEntryOrderList.push(mainCourseObj.order);
      this.mainAndManualEntryOrderList.sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
      this.examReportMainAndManualEntryDetails[mainCourseObj.order] = mainCourseObj;
      const rcdId = mainCourseObj['rcdId'];
      const requests = [
        this.studentService.getStudentByStandardIdAndCourseId(ecd.standard.id, ecd.course.id),
        this.examService.getStudentMarksByExamIdStandardIdAndRcdIdAndCourseId(this.examId, ecd.standard.id, rcdId, ecd.course.id)
      ];
      for (const de of this.examReportManualEntryDetails) {
        requests.push(this.examService.getStudentMarksByExamIdStandardIdAndRcdIdAndCourseId(
          this.examId, ecd.standard.id, de.id, ecd.course.id));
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
            if (this.studentIdsWithMarksAndCourses[d.studentId]) {
              this.studentIdsWithMarksAndCourses[d.studentId].marks = d.marks !== -1 ? d.marks : null;
              /**Added to check marks are removed while editing***/
              this.studentIdsWithMarksAndCourses[d.studentId].marksCopy = d.marks !== -1 ? d.marks : null;
              this.studentIdsWithMarksAndCourses[d.studentId].studentMarksId = d.id;
            }
          }
        }
        let index = 1; // examReportManualEntryDetails starts from 3 in res
        for (const de of this.examReportManualEntryDetails) {
          index++;
          for (const d of res[index]) {
            if (this.studentIdsWithMarksAndCourses[d.studentId]) {
              this.studentIdsWithMarksAndCourses[d.studentId][`rcdId${de.id}`].marks = d.marks !== -1 ? d.marks : null;
              /**Added to check marks are removed while editing***/
              this.studentIdsWithMarksAndCourses[d.studentId][`rcdId${de.id}`].marksCopy = d.marks !== -1 ? d.marks : null;
              this.studentIdsWithMarksAndCourses[d.studentId][`rcdId${de.id}`].studentMarksId = d.id;
            }
          }
        }
        this.isLoading = false;
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
        this.closeStandardStudentView();
      });
    } else {
      this.reportCardSettingsAdded = false;
      this.isLoading = false;
    }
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
    if (!hasError && (studentsMarksObj.length > 0 || this.deleteManualEntryStudentMarksIds.length > 0)) {
      this.examService.createStudentMarksForExamMByCourseIdAndRcdId(studentsMarksObj, data.id, this.selectedEcd.course.id)
        .subscribe((res) => {
          if (this.deleteManualEntryStudentMarksIds.length > 0) {
            this.examService.deleteStudentMarks(this.deleteManualEntryStudentMarksIds).subscribe(() => {
              data.isEdit = false;
              this.toastr.success(`${data.name} marks updated`, 'Success', { closeButton: true });
              this.selectExamCourse(this.selectedEcd);
            }, err => {
              this.toastr.error(err, 'Error', { closeButton: true });
              this.selectExamCourse(this.selectedEcd);
            });
          } else {
            data.isEdit = false;
            this.toastr.success(`${data.name} marks updated`, 'Success', { closeButton: true });
            this.selectExamCourse(this.selectedEcd);
          }
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

  saveCourseMarks() {
    const studentsMarksObj = [];
    const students = Object.keys(this.studentIdsWithMarksAndCourses);
    const fullMarks = this.selectedFullMarks;
    const courseId = this.isNonScholasticCourseSelected ? this.selectedNonScholasticCourseDTO.id : this.selectedEcd.course.id;
    const rcdId = !this.isNonScholasticCourseSelected ? this.examMainMarksDetailsWithGrade[this.selectedEcd.gsd.grade]['rcdId'] :
      this.selectedNonScholasticCourseDTO['rcdId'];
    let hasError = false;
    for (const studentId of students) {
      const studentMarksObj = this.getStudentMarksObj(studentId);
      if (studentMarksObj) {
        if (this.isNonScholasticCourseSelected || studentMarksObj.marks <= fullMarks) {
          studentsMarksObj.push(studentMarksObj);
        } else {
          this.toastr.error(`Maximum marks for ${this.selectedCourseLabel} is ${fullMarks}`, 'Error', { closeButton: true });
          hasError = true;
          break;
        }
      }
    }
    if (!hasError && (studentsMarksObj.length > 0 || this.deleteMainStudentMarksIds.length > 0)) {
      if (this.isNonScholasticCourseSelected) {
        this.examService.createStudentMarksForExamByCourseIdAndRcdId(studentsMarksObj, rcdId, courseId)
          .subscribe((res) => {
            if (this.deleteMainStudentMarksIds.length > 0) {
              this.examService.deleteGradesByStudentIdAndCourseId(this.deleteMainStudentMarksIds).subscribe(() => {
                this.isMarksEdit = false;
                this.toastr.success(`Exam marks updated`, 'Success', { closeButton: true });
                this.getMarksBasedOnSubject();
              }, err => {
                this.toastr.error(err, 'Error', { closeButton: true });
                this.getMarksBasedOnSubject();
              });
            } else {
              this.isMarksEdit = false;
              this.toastr.success(`Exam marks updated`, 'Success', { closeButton: true });
              this.getMarksBasedOnSubject();
            }
          }, err => {
            this.toastr.error(err, 'Error', { closeButton: true });
          });
      } else {
        this.examService.createStudentMarksForExamMByCourseIdAndRcdId(studentsMarksObj, rcdId, courseId)
          .subscribe((res) => {
            if (this.deleteMainStudentMarksIds.length > 0) {
              this.examService.deleteStudentMarks(this.deleteMainStudentMarksIds).subscribe(() => {
                this.isMarksEdit = false;
                this.toastr.success(`Exam marks updated`, 'Success', { closeButton: true });
                this.getMarksBasedOnSubject();
              }, err => {
                this.toastr.error(err, 'Error', { closeButton: true });
                this.getMarksBasedOnSubject();
              });
            } else {
              this.isMarksEdit = false;
              this.toastr.success(`Exam marks updated`, 'Success', { closeButton: true });
              this.getMarksBasedOnSubject();
            }
          }, err => {
            this.toastr.error(err, 'Error', { closeButton: true });
          });
      }
    }
  }

  getMarksBasedOnSubject() {
    if (this.isNonScholasticCourseSelected) {
      this.selectNonScholasticExamCourse(this.selectedNonScholasticCourseDTO);
    } else {
      this.selectExamCourse(this.selectedEcd);
    }
  }

  getStudentMarksObj(studentId) {
    if (this.studentIdsWithMarksAndCourses[studentId].marks ||
      this.studentIdsWithMarksAndCourses[studentId].marks === 0) {
      return {
        studentId: studentId,
        marks: this.studentIdsWithMarksAndCourses[studentId].marks,
        courseGrade: this.studentIdsWithMarksAndCourses[studentId].marks,
        id: this.studentIdsWithMarksAndCourses[studentId].studentMarksId,
      };
    } else if ((this.studentIdsWithMarksAndCourses[studentId].marks === null &&
      (this.studentIdsWithMarksAndCourses[studentId].marksCopy ||
        this.studentIdsWithMarksAndCourses[studentId].marksCopy === 0))) {
      if (!this.deleteMainStudentMarksIds.includes(this.studentIdsWithMarksAndCourses[studentId].studentMarksId)) {
        this.deleteMainStudentMarksIds.push(this.studentIdsWithMarksAndCourses[studentId].studentMarksId);
      }
    }
    return null;
  }

  getManualFieldStudentMarksObj(studentId, rcdId) {
    if (this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marks ||
      this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marks === 0) {
      return {
        studentId: studentId,
        marks: this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marks,
        id: this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].studentMarksId,
      };
    } else if ((this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marks === null &&
      (this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marksCopy ||
        this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].marksCopy === 0))) {
      if (!this.deleteManualEntryStudentMarksIds.includes(this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].studentMarksId)) {
        this.deleteManualEntryStudentMarksIds.push(this.studentIdsWithMarksAndCourses[studentId][`rcdId${rcdId}`].studentMarksId);
      }
    }
    return null;
  }

  closeStandardStudentView() {
    this.openStandardStudentResultsDetails = false;
    this.selectedEcd = null;
    this.selectedNonScholasticCourseDTO = null;
    this.selectedCourseLabel = '';
    this.examReportManualEntryDetails = [];
    this.examReportMainAndManualEntryDetails = {};
  }

  getObjectKeys(obj) {
    return obj ? Object.keys(obj) : [];
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
