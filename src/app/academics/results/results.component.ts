import { StudentService } from './../../_service/student.service';
import { StandardService } from 'src/app/_service/standard.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import * as moment from 'moment';
import { ExamService } from 'src/app/_service/exam.service';
import { MatTableDataSource, MatSort } from '@angular/material';
import { AuthenticationService } from '../../_service/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-results',
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.scss']
})
export class ResultsComponent implements OnInit {
  baseClassList = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VII', 'IX', 'X', 'XI', 'XII', 'LKG', 'UKG'];
  schoolClassList: any[];
  examsData: any;
  showcard: boolean;
  firstFormGroup: FormGroup;
  startDate: any;
  endDate: any;
  stdListResponseBody: any;
  sectionsList: any;
  selectedGrade: any;
  marksData: any;
  marksResultData: any;
  tableData: any = 1;
  dataSource: MatTableDataSource<any>;
  displayedColumns: any;
  uc: any;
  schoolInfoId: any;
  selectedExamId: any;
  selectedSectionId: any;

  constructor(private standardService: StandardService,
    private _formBuilder: FormBuilder,
    private examService: ExamService,
    private studentService: StudentService,
    private router: Router,
    private authService: AuthenticationService) {
      this.uc = authService.getUserContext();
      this.startDate = this.uc.currentSessionStartDate;
    this.endDate = this.uc.currentSessionEndDate;
    this.schoolInfoId = this.uc.currentUser.staffDTO.schoolInfo.id;
     }
    @ViewChild(MatSort) sort: MatSort;
  ngOnInit() {
    this.getStandardList();
    this.firstFormGroup = this._formBuilder.group({
      examName: ['', Validators.required],
      // startDate: [this.startDate, Validators.required],
      // endDate: [this.endDate, Validators.required],
      selectedGrade: ['', Validators.required]
    });
  }

  getStandardList() {
    this.standardService.getStandardListBySchoolId().subscribe((res) => {
      this.stdListResponseBody = res;     
      this.schoolClassList = [];
      this.stdListResponseBody.forEach(element => {
        if (this.baseClassList.indexOf(element.grade) !== -1) {
          this.schoolClassList.push(element.grade);
        }
      });
      const x = (names) => names.filter((v, i) => names.indexOf(v) === i);
      const unique = x(this.schoolClassList);
      this.schoolClassList = unique;
    });
  }

  onChange(event): void {
    this.examsData = null;
    this.showcard = false;
    this.selectedGrade = event.value;
  }

  getExams() {
    if (this.firstFormGroup.value.selectedGrade) {
      const schoolInfo = {
        startDate: moment(this.startDate).format('YYYY-MM-DD'),
        endDate: moment(this.endDate).format('YYYY-MM-DD'),
        schoolInfo:   this.schoolInfoId,
        grade: this.firstFormGroup.value.selectedGrade
      };
      this.examService.getExamsBySchoolInfoAndGrade(schoolInfo).subscribe((data) => {
        this.examsData = data;
        this.showcard = true;
      });
    }
    this.standardService.getStandardListBySchoolId().subscribe((res) => {
      if (res) {
        this.sectionsList = res.filter(standard => standard.grade === this.selectedGrade);
      }
    });
  }

  showResults(examId, sectionId) {
    this.selectedExamId = examId;
    this.selectedSectionId = sectionId;
    this.tableData = null;
    this.examService.getStudentMarksByExamIdAndStandardId(examId, sectionId).subscribe((res)=> {
      this.marksResultData = res;
      let resultsObjArray = [];
      this.studentService.getStudentByStandardId(sectionId).subscribe(studentList => {
        this.marksResultData.forEach(element1 => {
          const index = resultsObjArray.findIndex(e => e.studentId === element1.studentId);
          const index2 = studentList.findIndex(e => e.id === element1.studentId);
          const studentName = studentList[index2].firstName + studentList[index2].lastName;
          const rollNo = studentList[index2].rollNo;
          let examName = element1.examCourseDetailsDTO.course.masterSubject;
          if (index === -1) {
            resultsObjArray.push({
              studentId: element1.studentId,
              RollNumber : rollNo,
              Name: studentName,
              [examName]: element1.marks
            });
          } else {
            resultsObjArray[index][examName] = element1.marks;
          }
      });
      if (resultsObjArray.length > 0) {
        let coloumnNames = Object.keys(resultsObjArray[0]);
        this.displayedColumns = coloumnNames.slice(1);
        this.dataSource = new MatTableDataSource(resultsObjArray);
        this.tableData = resultsObjArray;
      }
      });
    });
    
  }

  editScores() {
    console.log('selectedExamId', this.selectedExamId);
    console.log('selectedSectionId', this.selectedSectionId);
    console.log('selectedGrade', this.selectedGrade);
    if (this.selectedExamId && this.selectedGrade) {
      this.router.navigate(['/academics/marks'], {queryParams: {examId: this.selectedExamId, grade: this.selectedGrade, section: this.selectedSectionId}});
    }
  }
}
