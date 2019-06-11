import { StudentService } from './../../../_service/student.service';
import { StandardService } from 'src/app/_service/standard.service';

import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ExamService } from 'src/app/_service/exam.service';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { element } from '@angular/core/src/render3';
import { GlobalService } from '../../../_service/global.service';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../../../_service/auth.service';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';
import { GlobalConstantsService } from '../../../_service/global-constants.service';

@Component({
  selector: 'app-marks-entry',
  templateUrl: './marks-entry.component.html',
  styleUrls: ['./marks-entry.component.scss']
})
export class MarksEntryComponent implements OnInit, OnDestroy {
  examSubjects: any[] = [];
  exam: any;
  selectedSubject: any;
  sectionsList: any;
  studentList: any;
  studentIdsWithMarksAndCourses: any;
  examCourseDetailsRes: any;
  studentsForm: FormGroup;
  studentsFormArray: any;
  formInvalid: boolean;
  examId: string;
  grade: string;
  grades: any[];
  existingMarksArray: any;
  selectedStandardId: any;
  section: string;
  noStudentsB: boolean;
  userContext: any;
  isExamPublished = true;
  standardsList = [];
  ecds = [];
  ecdIdsWithEcds = {};
  ecdIdsWithStudentMarks = {};
  subscriptionList: Subscription[] = [];
  classNames = {};
  constructor(private route: ActivatedRoute,
              private router: Router,
              private examService: ExamService,
              private standardService: StandardService,
              private studentService: StudentService,
              private globalService: GlobalService,
              private globalConstantService: GlobalConstantsService,
              private _formBuilder: FormBuilder,
              private authenticationService: AuthenticationService,
              private toastr: ToastrService,
              private confirmPopupService: ConfirmPopupService) { }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.examId = this.route.snapshot.queryParamMap.get('examId');
      this.classNames = this.globalConstantService.getClassWithNames();
      this.subscriptionList.push(
        this.confirmPopupService.confirmDelete.subscribe((data) => {
          this.confirmPublishExamMarks(data.id)
        }),
      );
      this.globalService.getStandardListForSchoolInfo().subscribe((standardsList) => {
        this.standardsList = standardsList;
        this.examService.getExamById(this.examId).subscribe(res => {
        if (res.status === 'PUBLISHED' || res.status === 'RESULTS_DECLARED') {
          this.isExamPublished = true;
          this.exam = res;
          this.grades = res.grades;
        } else {
          this.isExamPublished = false;
        }
      });
      });
    }
  }

  publishExamMarks(grade) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit(
      {data: {id: grade},
        completeMessage: `Do you want to publish marks for ${name}`,
        popUpHeader: 'Publish Marks'});
  }

  confirmPublishExamMarks(grade) {
    this.examService.publishExamMarksForSlotsByGradeAndExamId(grade, this.examId).subscribe(res => {
      this.toastr.success(`Exam marks published for grade: ${grade}`, 'Success', { closeButton: true });
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  updateSectionsList() {
    this.sectionsList = this.standardsList.filter(standard => standard.grade === this.grade);
  }

  viewOrAddMarks(grade) {
    this.grade = grade;
    this.updateSectionsList();
    this.getExamCourseDetails();
  }

  showAllGrades() {
    this.grade = null;
    this.selectedStandardId = null;
  }

  getExamCourseDetails() {
    this.ecds = [];
    this.examService.getExamCourseDetailsByGradesAndExamId([this.grade], this.examId).subscribe((data) => {
      this.ecds = data;
    })
  }

  selectedSubjects(event) {
    this.selectedSubject = event.value;
    this.studentsFormArray = [];
  }

  selectedStandard(sectionId) {
    this.selectedStandardId = sectionId;
    this.studentsFormArray = [];
    for (const ecd of this.ecds) {
      ecd.isEdit = false;
    }
    this.populateStudentList();
  }

  populateStudentList() {
    this.noStudentsB = false;
    this.studentList = [];
    this.studentIdsWithMarksAndCourses = {};
    this.studentService.getStudentByStandardId(this.selectedStandardId).subscribe(res => {
      if (res) {
        this.noStudentsB = res.length == 0 ? true : false;
        this.studentList = res;
        for (const student of this.studentList) {
          this.studentIdsWithMarksAndCourses[student.id] = {
            student: student,
          };
        }
        this.generateStudentListForm();
      }
    },
    err => {
      console.log(err);
    });
  }

  addEcdToStudentList(ecd) {
    for (const student of this.studentList) {
      this.studentIdsWithMarksAndCourses[student.id][`ecd${ecd.id}`] = this.globalService.copyObj(ecd);
      this.studentIdsWithMarksAndCourses[student.id][`ecd${ecd.id}`].studentMarksId = null;
    }
  }

  generateStudentListForm() {
    this.existingMarksArray = [];
    this.ecdIdsWithStudentMarks = {};
    this.ecdIdsWithEcds = {};
    if (this.selectedStandardId) {
      this.ecds.forEach((ecd) => {
        this.ecdIdsWithEcds[ecd.id] = this.globalService.copyObj(ecd);
        this.addEcdToStudentList(ecd);
      })
      this.examService.getStudentMarksByExamIdAndStandardId(this.examId, this.selectedStandardId).subscribe((data) => {
        for (const d of data) {
          const ecdId = d.examCourseDetailsDTO.id;
          this.studentIdsWithMarksAndCourses[d.studentId]['ecd' + ecdId].marks = d.marks;
          this.studentIdsWithMarksAndCourses[d.studentId]['ecd' + ecdId].studentMarksId = d.id;
        }
      })
    }
  }

  editCourseMarks(ecd) {
    ecd.isEdit = true;
  }

  saveCourseMarks(ecd) {
    const studentsMarksObj = [];
    const students = Object.keys(this.studentIdsWithMarksAndCourses);
    const courseLabel = ecd.course.masterSubject + ' (' + ecd.course.courseCode + ')';
    const fullMarks = ecd.fullMarks;
    let hasError = false;
    for (const studentId of students) {
      const studentMarksObj = this.getStudentMarksObj(studentId, ecd.id);
      if (studentMarksObj) {
        if (studentMarksObj.marks <= fullMarks) {
          studentsMarksObj.push(studentMarksObj);
        } else {
          this.toastr.error(`Maximum marks for ${courseLabel} is ${fullMarks}`, 'Error', { closeButton: true });
          hasError = true;
          break;
        }
      }
    }
    if (!hasError && studentsMarksObj.length > 0) {
      this.examService.createStudentMarksForExam(studentsMarksObj, ecd.id).subscribe((res) => {
        ecd.isEdit = false;
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

  getStudentMarksObj(studentId, ecdId) {
    if (this.studentIdsWithMarksAndCourses[studentId]['ecd' + ecdId].marks ||
      this.studentIdsWithMarksAndCourses[studentId]['ecd' + ecdId].marks === 0) {
      return {
        studentId: studentId,
        marks: this.studentIdsWithMarksAndCourses[studentId]['ecd' + ecdId].marks,
        examCourseDetailsDTO: {
          id: ecdId
        },
        id: this.studentIdsWithMarksAndCourses[studentId]['ecd' + ecdId].studentMarksId,
      }
    }
    return null;
  }

  saveStudentsAllEcdMarks() {
    const studentsMarksObj = [];
    for (const ecd of this.ecds) {
      ecd.isEdit = false;
      const students = Object.keys(this.studentIdsWithMarksAndCourses);
      for (const studentId of students) {
        const studentMarksObj = this.getStudentMarksObj(studentId, ecd.id);
        if (studentMarksObj) {
          studentsMarksObj.push(studentMarksObj);
        }
      }
    }

    // if (studentsMarksObj.length > 0) {
    //   this.examService.createStudentMarksForExam(studentsMarksObj).subscribe((res) => {
    //     console.log(res);
    //   });
    // }
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
