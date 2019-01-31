import { SchoolService } from './../../_service/school.service';
import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, Validators, FormArray} from '@angular/forms';
import * as moment from 'moment';
import { MatStepper } from '@angular/material/stepper';
import { MatTableDataSource } from '@angular/material/table';

export interface PeriodicElement {
  date: string;
}

const ELEMENT_DATA: PeriodicElement[] = [
];


@Component({
  selector: 'app-exams',
  templateUrl: './exams.component.html',
  styleUrls: ['./exams.component.scss']
})



export class ExamsComponent implements OnInit {
  isLinear = false;
  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;
  minDate = new Date(2000, 0, 1);
  maxDate = new Date(2020, 0, 1);
  forenoonAmPm = 'AM';
  forenoonAmPmChange: any;
  displayedColumns: string[] = ['date', 'name', 'weight', 'symbol'];
  thirdFormGroup: FormGroup;
  selectedClass: any;
  selectedDate: any;
  baseClassList = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VII', 'IX', 'X', 'XI', 'XII', 'LKG', 'UKG'];
  schoolClassList: any[] = [];
  apiBody1: any;
  startDate: string;
  endDate: string;
  examDays: PeriodicElement[] = [];
  dataSource: MatTableDataSource<{}>;
  firstFormResponse: any;
  selectedGrade: any;
  selectedGradeCourses: any;
  examCreationArray: any[] = [];
  foreNoonGsdId: any;
  afterNoonGsdId: any;
  constructor(private _formBuilder: FormBuilder, private schoolService: SchoolService) { }

  ngOnInit() {
    this.getStandardList();
    this.firstFormGroup = this._formBuilder.group({
      examName: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      selectedGrade: ['', Validators.required]
    });
    this.secondFormGroup = this._formBuilder.group({
      timeHoursSlotOne: ['', [Validators.required , Validators.max(23), Validators.min(0)]],
      timeHoursSlotTwo: ['', [Validators.required , Validators.max(59), Validators.min(0)]],
      timeMiutesSlotOne: ['', [Validators.required , Validators.max(23), Validators.min(0)]],
      timeMiutesSlotTwo: ['', [Validators.required, Validators.max(59), Validators.min(0)]],
      durationMiutesSlotOne: ['', Validators.required],
      durationMiutesSlotTwo: ['', Validators.required]
    });
    this.thirdFormGroup = this._formBuilder.group({
      secondCtrl: ['', Validators.required],
      courseDateSlots: this._formBuilder.array([])
    });
    // const courseDateSlot = this._formBuilder.group({
    //   gsdId: [],
    // });
    // console.log('stepper');
    // console.log(JSON.parse(localStorage.getItem('user_context')).holidayList);
  }
  create_courseDateSlots() {

  }
  firstStepSubmit(stepper: MatStepper, form) {
    const apiBody = {
      startDate: moment(this.firstFormGroup.controls.startDate.value).format('YYYY-MM-DD'),
      endDate: moment(this.firstFormGroup.controls.endDate.value).format('YYYY-MM-DD'),
      name: this.firstFormGroup.controls.examName.value,
      grade: this.firstFormGroup.controls.selectedGrade.value,
      schoolInfoId : 1
    };
    console.log('this.apiBody1', apiBody);
    // this.schoolService.createExam();
    if (this.firstFormGroup.valid) {
      this.startDate = moment(this.firstFormGroup.controls.startDate.value).format('YYYY-MM-DD');
      this.endDate = moment(this.firstFormGroup.controls.endDate.value).format('YYYY-MM-DD');
      this.getExamBuffferBoard();
      this.selectedGrade = this.firstFormGroup.controls.selectedGrade.value;
      this.getCourseList(this.selectedGrade);
      this.foreNoonGsdId = 1;
      this.afterNoonGsdId = 2;
      // this.schoolService.createExam(apiBody).subscribe((res: any) => {
      //   if (res) {
      //     this.firstFormResponse = res;
      //     console.log('firstFormResponse', this.firstFormResponse);
      //     stepper.next();
      //   }
      // });
      stepper.next();
    }
  }

  getCourseList(grade) {
    this.schoolService.getCourseBySchoolInfoAndGrade(grade).subscribe((res) => {
      if (res) {
        this.selectedGradeCourses = res;
        console.log('selectedGradeCourses', this.selectedGradeCourses);
        this.selectedGradeCourses.forEach(element => {
          this.examCreationArray.push({
            courseName: element.masterSubject,
            courseId: element.id,
            date: null,
            gsdId: null
          });
        });
        this.thirdFormGroup = this._formBuilder.group({
          secondCtrl: ['', Validators.required],
          courseDateSlots: this._formBuilder.array(this.examCreationArray)
        });
        let departmentControl =   <FormArray>this.thirdFormGroup.controls.courseDateSlots;
        this.examCreationArray.forEach(department => {
        control.push(this.fb.group({name: department.yourProperty}))
        })
        // get courseDateSlotForms() {
        //   return this.thirdFormGroup.get('courseDateSlots') as FormArray;
        // }
      }
    });
  }

  getExamBuffferBoard() {
    const difference = moment(this.endDate).diff(this.startDate, 'd');
    let day = this.startDate;
    for (let i = 0; i <= difference; i++ ) {
      if (moment(day).format('ddd') !== 'Sun') {
        this.examDays.push({
          date: moment(day).format('Do MMM YYYY, dddd')
        });
      }
      day = moment(this.startDate).add( i + 1 , 'd').format('YYYY-MM-DD');
    }
    console.log('examDays', this.examDays);
    this.dataSource = new MatTableDataSource(this.examDays);
  }

  getDate(date) {
    return moment(date).format('YYYY-MM-DD');
  }

  consoleForm() {
    console.log('this.thirdFormGroup.controls', this.thirdFormGroup.controls);
  }

  getStandardList() {
    let responseBody: any;
    this.schoolService.getStandardListBySchoolId().subscribe((res) => {
      responseBody = res;
      responseBody.forEach(element => {
        if ( this.baseClassList.indexOf(element.grade) !== -1) {
          this.schoolClassList.push(element.grade);
        }
      });
      const x = (names) => names.filter((v, i) => names.indexOf(v) === i);
      const unique = x(this.schoolClassList);
      this.schoolClassList = unique;
    });
  }

  function1() {
    console.log('toggle', this.forenoonAmPmChange);
  }
}
