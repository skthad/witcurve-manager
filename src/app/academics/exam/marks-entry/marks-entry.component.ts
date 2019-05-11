import { StudentService } from './../../../_service/student.service';
import { StandardService } from 'src/app/_service/standard.service';

import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ExamService } from 'src/app/_service/exam.service';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { element } from '@angular/core/src/render3';
import { GlobalService } from '../../../_service/global.service';

@Component({
  selector: 'app-marks-entry',
  templateUrl: './marks-entry.component.html',
  styleUrls: ['./marks-entry.component.scss']
})
export class MarksEntryComponent implements OnInit {
  examSubjects: any[] = [];
  examName: string;
  selectedSubject: any;
  sectionsList: any;
  studentList: any;
  examCourseDetailsRes: any;
  studentsForm: FormGroup;
  studentsFormArray: any;
  formInvalid: boolean;
  examId: string;
  grade: string;
  existingMarksArray: any;
  selctedStandardId: any;
  section: string;
  noStudentsB: boolean;
  constructor(private route: ActivatedRoute,
              private router: Router,
              private examService: ExamService,
              private standardService: StandardService,
              private studentService: StudentService,
              private globalService: GlobalService,
              private _formBuilder: FormBuilder, ) { }

  ngOnInit() {
    this.examId = this.route.snapshot.queryParamMap.get('examId');
    this.grade = this.route.snapshot.queryParamMap.get('grade');
    // this.section = this.route.snapshot.queryParamMap.get('section');
    this.examService.getExamCourseDetailsByGradeAndExamId(this.grade, this.examId).subscribe(res => {

      this.examCourseDetailsRes = res;
      this.examSubjects = res.map(exam => exam.course.masterSubject);

    });
    this.globalService.getStandardListForSchoolInfo().subscribe((res) => {
      if (res) {
        this.sectionsList = res.filter(standard => standard.grade === this.grade);

      }
    });
  }

  selectedSubjects(event) {
    this.selectedSubject = event.value;
    this.studentsFormArray = [];
  }

  selectedStandard(event) {
    this.selctedStandardId = event.value;
    this.studentsFormArray = [];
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
  
  generateStudentListForm() {
    this.existingMarksArray = [];
    this.studentsFormArray = this._formBuilder.array([]);
    this.examService.getStudentMarksByExamIdAndEcdId(this.examId, this.examCourseDetailsRes[this.selectedSubject].id).subscribe(
      res => {
        if (res.length > 0) {
          this.existingMarksArray = res;
          this.studentList.forEach(student => {
            const index = this.existingMarksArray ? this.existingMarksArray.findIndex(element => element.studentId === student.id) : null;
            const formGroup = this._formBuilder.group({
              studentName: [`${student.firstName} ${student.lastName}`, Validators.required],
              studentId: [student.id, Validators.required],
              studentRollNumber: [student.rollNo, Validators.required],
              marks: [index !== -1 ? this.existingMarksArray[index].marks : null, [Validators.required, Validators.max(100), Validators.min(0)]],
              marksObjId: index !== -1 ? this.existingMarksArray[index].id : null
            });
            this.studentsFormArray.push(formGroup);
          });
        } else {
          this.studentList.forEach(student => {
            const formGroup = this._formBuilder.group({
              studentName: [`${student.firstName} ${student.lastName}`, Validators.required],
              studentId: [student.id, Validators.required],
              studentRollNumber: [student.rollNo, Validators.required],
              marks: [null, [Validators.required, Validators.max(100), Validators.min(0)]]
            });
            this.studentsFormArray.push(formGroup);
          });
        }
      }
    );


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
