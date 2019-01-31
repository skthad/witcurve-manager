import { StandardService } from './../../_service/standard.service';
import { StaffService } from './../../_service/staff.service';
import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, Validators, FormArray} from '@angular/forms';
import * as moment from 'moment';
import { MatStepper } from '@angular/material/stepper';
import { MatTableDataSource } from '@angular/material/table';
import { ToastrService } from 'ngx-toastr';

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
  examId: any;
  constructor(private _formBuilder: FormBuilder,
    private staffService: StaffService, private toastr: ToastrService, private standardService: StandardService) { }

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
      allExamsCreated: [false],
    });
  }
  create_courseDateSlots() {

  }
  firstStepSubmit(stepper: MatStepper) {
    const apiBody = {
      startDate: moment(this.firstFormGroup.controls.startDate.value).format('YYYY-MM-DD'),
      endDate: moment(this.firstFormGroup.controls.endDate.value).format('YYYY-MM-DD'),
      name: this.firstFormGroup.controls.examName.value,
      grade: this.firstFormGroup.controls.selectedGrade.value,
      schoolInfoId : 1
    };
    console.log('this.apiBody1', apiBody);
    // this.staffService.createExam();
    if (this.firstFormGroup.valid) {
      this.startDate = moment(this.firstFormGroup.controls.startDate.value).format('YYYY-MM-DD');
      this.endDate = moment(this.firstFormGroup.controls.endDate.value).format('YYYY-MM-DD');
      this.getExamBuffferBoard();
      this.selectedGrade = this.firstFormGroup.controls.selectedGrade.value;
      this.getCourseList(this.selectedGrade);
      this.foreNoonGsdId = 1;
      this.afterNoonGsdId = 2;
      this.staffService.createExam(apiBody).subscribe((res: any) => {
        if (res) {
          this.firstFormResponse = res;
          console.log('firstFormResponse', this.firstFormResponse);
          this.examId = this.firstFormResponse.id;
          stepper.next();
        }
      },
      err => {
          this.toastr.error('Please check the data', 'Error', { closeButton: true });
        console.log(err);
      });
    }
  }

  secondStepSubmit(stepper: MatStepper) {
    // tslint:disable-next-line:max-line-length
    if (this.secondFormGroup.controls.timeHoursSlotOne && this.secondFormGroup.controls.timeHoursSlotTwo && this.secondFormGroup.controls.timeMiutesSlotOne && this.secondFormGroup.controls.timeMiutesSlotTwo && this.secondFormGroup.controls.durationMiutesSlotOne && this.secondFormGroup.controls.durationMiutesSlotTwo ) {
      const slotOneStart = `${this.secondFormGroup.controls.timeHoursSlotOne}${this.secondFormGroup.controls.timeMiutesSlotOne}`;
      const slotTwoStart = `${this.secondFormGroup.controls.timeHoursSlotTwo}${this.secondFormGroup.controls.timeMiutesSlotTwo}`;
      const durationSlotOne = this.secondFormGroup.controls.durationMiutesSlotOne;
      const durationSlotTwo = this.secondFormGroup.controls.durationMiutesSlotTwo;
      const apiBody = [
        {
          start: slotOneStart,
          duration: durationSlotOne,
          recess: false,
          grade: this.selectedGrade,
          status: 'ACTIVE',
          examId: this.examId
        },
        {
          start: slotTwoStart,
          duration: durationSlotTwo,
          recess: false,
          grade: this.selectedGrade,
          status: 'ACTIVE',
          examId: this.examId
        }
      ];
      console.log('slots apiBody', apiBody);
      this.staffService.createExamSlots(apiBody).subscribe(res => {
        if (res) {
          this.foreNoonGsdId = res[0].id;
          this.afterNoonGsdId = res[1].id;
          this.secondFormGroup.reset();
          stepper.next();
        }
      },
      err => {
          this.toastr.error('Please check the data', 'Error', { closeButton: true });
        console.log(err);
      });
    }
  }

  getCourseList(grade) {
    this.staffService.getCourseBySchoolInfoAndGrade(grade).subscribe((res) => {
      if (res) {
        this.selectedGradeCourses = res;
        console.log('selectedGradeCourses', this.selectedGradeCourses);
        this.selectedGradeCourses.forEach(element => {
          this.examCreationArray.push({
            courseName: element.masterSubject,
            courseId: element.id,
            date: null,
            gsdId: null,
            saved: false,
            savedId: null
          });
        });
      }
    });
  }
  changed(e, index) {
    console.log(e);
    if (this.examCreationArray[index].date && this.examCreationArray[index].gsdId ) {
      if (this.examCreationArray[index].saved && this.examCreationArray[index].savedId) {
        // PUT method
        const apiBodyExamPUT = {
          id: this.examCreationArray[index].savedId,
          gsd : { id: this.examCreationArray[index].gsdId},
          date: this.examCreationArray[index].date,
          course: { id: this.examCreationArray[index].courseId}
        };
        this.staffService.updateExamCourseDetails(apiBodyExamPUT, this.examId).subscribe( res => {
            this.examCreationArray[index].saved = true;
            this.examCreationArray[index].savedId = res.id;
        },
        err => {
          console.log('err', err);
          this.examCreationArray[index].saved = false;
            this.examCreationArray[index].savedId = null;
            this.examCreationArray[index].date = null;
            this.examCreationArray[index].gsdId = null;
        });
        console.log(apiBodyExamPUT);
      } else {
        // POST method
        const apiBodyExam = {
          gsd : { id: this.examCreationArray[index].gsdId},
          date: this.examCreationArray[index].date,
          course: { id: this.examCreationArray[index].courseId}
        };
        this.staffService.createExamCourseDetails(apiBodyExam, this.examId).subscribe( res => {
          if (res) {
            this.examCreationArray[index].saved = true;
            this.examCreationArray[index].savedId = res.id;
          }
        },
        err => {
          console.log('err', err);
        });
      }
      console.log('this.examCreationArray[index]', this.examCreationArray[index]);
    }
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
    this.standardService.getStandardListBySchoolId().subscribe((res) => {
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
