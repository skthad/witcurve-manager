import { StudentService } from './../../../_service/student.service';
import { StandardService } from 'src/app/_service/standard.service';

import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ExamService } from 'src/app/_service/exam.service';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { element } from '@angular/core/src/render3';
import { GlobalService } from '../../../_service/global.service';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../../../_service/auth.service';
import { forkJoin, Observable } from 'rxjs';

@Component({
  selector: 'app-marks-entry',
  templateUrl: './marks-entry.component.html',
  styleUrls: ['./marks-entry.component.scss']
})
export class MarksEntryComponent implements OnInit {
  examSubjects: any[] = [];
  exam: any;
  selectedSubject: any;
  sectionsList: any;
  studentList: any;
  examCourseDetailsRes: any;
  studentsForm: FormGroup;
  studentsFormArray: any;
  formInvalid: boolean;
  examId: string;
  grade: string;
  grades: any[];
  existingMarksArray: any;
  selctedStandardId: any;
  section: string;
  noStudentsB: boolean;
  userContext: any;
  isExamPublished = true;
  standardsList = [];
  ecds = [];
  ecdIdsWithEcds = {};
  ecdIdsWithStudentMarks = {};
  constructor(private route: ActivatedRoute,
              private router: Router,
              private examService: ExamService,
              private standardService: StandardService,
              private studentService: StudentService,
              private globalService: GlobalService,
              private _formBuilder: FormBuilder,
              private authenticationService: AuthenticationService) { }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.examId = this.route.snapshot.queryParamMap.get('examId');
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
        // this.examCourseDetailsRes = res;
        // this.examSubjects = res.map(exam => exam.course.masterSubject);

      });
      });
    }
  }

  updateSectionsList() {
    this.sectionsList = this.standardsList.filter(standard => standard.grade === this.grade);
  }

  publishMarks(grade) {
    this.grade = grade;
    this.updateSectionsList();
  }

  viewOrAddMarks(grade) {
    this.grade = grade;
    this.updateSectionsList();
    this.getExamCourseDetails();
  }

  getExamCourseDetails() {
    this.ecds = [];
    this.examService.getExamCourseDetailsByGradesAndExamId([this.grade], this.examId).subscribe((data) => {
      console.log(data);
      this.ecds = data;
    })
  }

  selectedSubjects(event) {
    this.selectedSubject = event.value;
    this.studentsFormArray = [];
  }

  selectedStandard(sectionId) {
    this.selctedStandardId = sectionId;
    this.studentsFormArray = [];
    this.populateStudentList();
  }

  populateStudentList() {
    this.studentService.getStudentByStandardId(this.selctedStandardId).subscribe(res => {
      if (res) {
        this.noStudentsB = res.length == 0 ? true : false;
        this.studentList = res;
        this.generateStudentListForm();
      }
    },
    err => {
      console.log(err);
    });
  }

  requestDataFromMultipleEcdsSources(): Observable<any[]> {
    const responses = [];
    this.ecdIdsWithEcds = {};
    this.ecds.forEach((ecd) => {
      responses.push(this.examService.getStudentMarksByExamIdAndEcdId(this.examId, ecd.id));
      this.ecdIdsWithEcds[ecd.id] = ecd;
    })
    return forkJoin(responses);
  }

  generateStudentListForm() {
    this.existingMarksArray = [];
    this.ecdIdsWithStudentMarks = {};
    this.studentsFormArray = this._formBuilder.array([]);
    this.requestDataFromMultipleEcdsSources().subscribe((data) => {
      console.log(data);
      let index = 0;
      for (const d of data) {
        this.ecdIdsWithStudentMarks[this.ecds[index].id] = d;
      }
    })
    // this.examService.getStudentMarksByExamIdAndEcdId(this.examId, this.examCourseDetailsRes[this.selectedSubject].id).subscribe(
    //   res => {
    //     if (res.length > 0) {
    //       this.existingMarksArray = res;
    //       this.studentList.forEach(student => {
    //         const index = this.existingMarksArray ? this.existingMarksArray.findIndex(element => element.studentId === student.id) : null;
    //         const formGroup = this._formBuilder.group({
    //           studentName: [`${student.firstName} ${student.lastName}`, Validators.required],
    //           studentId: [student.id, Validators.required],
    //           studentRollNumber: [student.rollNo, Validators.required],
    //           marks: [index !== -1 ? this.existingMarksArray[index].marks : null, [Validators.required, Validators.max(100), Validators.min(0)]],
    //           marksObjId: index !== -1 ? this.existingMarksArray[index].id : null
    //         });
    //         this.studentsFormArray.push(formGroup);
    //       });
    //     } else {
    //       this.studentList.forEach(student => {
    //         const formGroup = this._formBuilder.group({
    //           studentName: [`${student.firstName} ${student.lastName}`, Validators.required],
    //           studentId: [student.id, Validators.required],
    //           studentRollNumber: [student.rollNo, Validators.required],
    //           marks: [null, [Validators.required, Validators.max(100), Validators.min(0)]]
    //         });
    //         this.studentsFormArray.push(formGroup);
    //       });
    //     }
    //   }
    // );
  }

  submitMarks() {
    if (this.studentsFormArray.valid) {
      const apiBody = [];
      if (this.existingMarksArray.length > 0) {
        this.studentsFormArray.controls.forEach(control => {
          const marksObj = {
            id: control.controls.marksObjId.value,
            studentId: control.controls.studentId.value,
            marks: control.controls.marks.value,
            examCourseDetailsDTO: {
              id: this.examCourseDetailsRes[this.selectedSubject].id
            }
          }
          apiBody.push(marksObj);
        });
        this.examService.createStudentMarksForExam(apiBody).subscribe((res) => {
          this.generateStudentListForm();
        });
      } else {
        this.studentsFormArray.controls.forEach(control => {
          const marksObj = {
            studentId: control.controls.studentId.value,
            marks: control.controls.marks.value,
            examCourseDetailsDTO: {
              id: this.examCourseDetailsRes[this.selectedSubject].id
            }
          }
          apiBody.push(marksObj);
        });
        this.examService.createStudentMarksForExam(apiBody).subscribe((res) => {
          this.generateStudentListForm();
        });
      }

      this.formInvalid = false;
    } else {
      this.formInvalid = true;
    }
  }
}
