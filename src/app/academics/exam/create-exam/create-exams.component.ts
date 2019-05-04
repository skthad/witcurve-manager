import { AuthenticationService } from 'src/app/_service/auth.service';
import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import * as moment from 'moment';
import { MatStepper } from '@angular/material/stepper';
import { MatTableDataSource } from '@angular/material/table';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { ExamService } from 'src/app/_service/exam.service';
import { StaffService } from 'src/app/_service/staff.service';
import { StandardService } from 'src/app/_service/standard.service';
import { ExamSlotAdjustmentComponent } from '../exam-slot-adjustment/exam-slot-adjustment.component';

export interface PeriodicElement {
  date: string;
}

const ELEMENT_DATA: PeriodicElement[] = [
];


@Component({
  selector: 'app-create-exams',
  templateUrl: './create-exams.component.html',
  styleUrls: ['./create-exams.component.scss']
})
export class CreateExamsComponent implements OnInit {
  isLinear = false;
  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;
  minDate = new Date(2000, 0, 1);
  maxDate = new Date(2020, 0, 1);
  forenoonAmPm = 'AM';
  forenoonAmPmChange: any;
  displayedColumns: string[] = ['date', 'name', 'weight', 'symbol'];
  thirdFormGroup: FormGroup;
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
  slotOneGsdId: any;
  slotTwoGsdId: any;
  slotList: any[] = [];
  examId: any;
  filteredExamCreationArray: any;
  editMode: any;
  examName: any;
  grade: any;
  displayOne: boolean;
  displayTwo: boolean;
  examTable: any[] = [];
  displayThree: boolean;
  timeHoursSlotOne: number;
  timeHoursEndSlotOne: number;
  timeHoursSlotTwo: number;
  timeMiutesSlotOne: number;
  timeHoursEndSlotTwo: number;
  timeMiutesEndSlotOne: number;
  timeMiutesSlotTwo: number;
  timeMiutesEndSlotTwo: number;
  isSlotAdjustmentCompleted = false;
  initialSlotsApiBody: any;
  userContext: any;
  schoolInfoId: any;
  timeAmPmSlotOne = 'AM';
  timeAmPmEndSlotOne = 'AM';
  timeAmPmSlotTwo = 'AM';
  timeAmPmEndSlotTwo = 'AM';
  @ViewChild(ExamSlotAdjustmentComponent) examSlotAdjustmentComp: ExamSlotAdjustmentComponent ;

  constructor(private _formBuilder: FormBuilder,
              private staffService: StaffService,
              private toastr: ToastrService,
              private examService: ExamService,
              private standardService: StandardService,
              private router: Router,
              private route: ActivatedRoute,
              private authenticationService: AuthenticationService) {
     }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.minDate = new Date(this.userContext.currentSessionStartDate);
      this.maxDate = new Date(this.userContext.currentSessionEndDate);
      this.editMode = (this.route.snapshot.queryParamMap.get('edit') == 'true');
      if (this.editMode) {
        this.selectedGrade = this.route.snapshot.queryParamMap.get('grade');
        this.examId = this.route.snapshot.queryParamMap.get('examId');
        this.examService.getExamById(this.examId).subscribe(res => {
          this.examName = res.name;
          this.startDate = res.startDate;
          this.endDate = res.endDate;
          this.selectedGrade = res.grade;
          this.createFirstFormGroup();
          this.getExamCourseDetails();
          this.getExamBuffferBoard();
          this.displayOne = true;
        });
      } else {
        this.displayOne = true;
        this.displayThree = true;
        this.createFirstFormGroup();
      }
      this.getStandardList();
      if (this.editMode) {
        this.examService.getExamSlotsByGradeAndExamId(this.selectedGrade, this.examId).subscribe(
          res => {
            this.setInitialSlotsData(res);
            this.displayTwo = true;
          }
        );
      } else {
        this.createSecondFormGroup([]);
        this.displayTwo = true;
      }
    }
  }

  setInitialSlotsData(res) {
    if (res.length > 0) {
      this.initialSlotsApiBody = [];
      this.slotOneGsdId = +res[0].id;
      this.timeHoursSlotOne = +res[0].start.slice(2);
      this.timeMiutesSlotOne = +res[0].start.slice(-2);
      this.initialSlotsApiBody.push({
        start: res[0].start,
        duration: res[0].durationSlotOne,
        recess: res[0].recess,
        grade: res[0].grade,
        status: res[0].status,
        examId: res[0].examId,
        id: res[0].id
      });
      if (res.length > 1) {
        this.slotTwoGsdId = +res[1].id;
        this.timeHoursSlotTwo = +res[1].start.slice(2);
        this.timeMiutesSlotTwo = +res[1].start.slice(-2);
        this.initialSlotsApiBody.push({
          start: res[1].start,
          duration: res[1].durationSlotOne,
          recess: res[1].recess,
          grade: res[1].grade,
          status: res[1].status,
          examId: res[1].examId,
          id: res[1].id
        });
      }
      this.createSecondFormGroup(res);
      this.slotList = [];
      this.slotList.push({
        id: this.slotOneGsdId,
        name: 'Slot 1'
      });
      if (this.slotTwoGsdId) {
        this.slotList.push({
          id: this.slotTwoGsdId,
          name: 'Slot 2'
        });
      }
    } else {
      this.initialSlotsApiBody = [];
      this.createSecondFormGroup([]);
      this.displayTwo = true;
    }
  }
  createFirstFormGroup() {
    this.firstFormGroup = this._formBuilder.group({
      examName: [this.examName ? this.examName : '', Validators.required],
      startDate: [this.startDate ? new Date(this.startDate) : '', Validators.required],
      endDate: [this.endDate ? new Date(this.endDate) : '', Validators.required],
    });
  }

  createSecondFormGroup(res) {
    if (res.length > 1) {
      this.secondFormGroup = this._formBuilder.group({
        timeHoursSlotOne: [this.timeHoursSlotOne ? this.timeHoursSlotOne : '', [Validators.required, Validators.max(12), Validators.min(0)]],
        timeHoursEndSlotOne: [this.timeHoursEndSlotOne ? this.timeHoursEndSlotOne : '', [Validators.required, Validators.max(12), Validators.min(0)]],
        timeHoursSlotTwo: [this.timeHoursSlotTwo ? this.timeHoursSlotTwo : '', [Validators.max(12), Validators.min(0)]],
        timeHoursEndSlotTwo: [this.timeHoursEndSlotTwo ? this.timeHoursEndSlotTwo : '', [Validators.max(12), Validators.min(0)]],
        timeMiutesSlotOne: [this.timeMiutesSlotOne ? this.timeMiutesSlotOne : '', [Validators.required, Validators.max(59), Validators.min(0)]],
        timeMiutesEndSlotOne: [this.timeMiutesEndSlotOne ? this.timeMiutesEndSlotOne : '', [Validators.required, Validators.max(59), Validators.min(0)]],
        timeMiutesSlotTwo: [this.timeMiutesSlotTwo ? this.timeMiutesSlotTwo : '', [Validators.max(59), Validators.min(0)]],
        timeMiutesEndSlotTwo: [this.timeMiutesEndSlotTwo ? this.timeMiutesEndSlotTwo : '', [Validators.max(59), Validators.min(0)]],
      });
    } else {
      this.secondFormGroup = this._formBuilder.group({
        timeHoursSlotOne: [this.timeHoursSlotOne ? this.timeHoursSlotOne : '', [Validators.required, Validators.max(12), Validators.min(0)]],
        timeHoursEndSlotOne: [this.timeHoursEndSlotOne ? this.timeHoursEndSlotOne : '', [Validators.required, Validators.max(12), Validators.min(0)]],
        timeAmPmSlotOne: ['AM', [Validators.required]],
        timeAmPmEndSlotOne: ['AM', [Validators.required]],
        timeAmPmSlotTwo: [null, []],
        timeAmPmEndSlotTwo: [null, []],
        timeMiutesSlotOne: [this.timeMiutesSlotOne ? this.timeMiutesSlotOne : '', [Validators.required, Validators.max(59), Validators.min(0)]],
        timeMiutesEndSlotOne: [this.timeMiutesEndSlotOne ? this.timeMiutesEndSlotOne : '', [Validators.required, Validators.max(59), Validators.min(0)]],
        timeHoursSlotTwo: [this.timeHoursSlotTwo ? this.timeHoursSlotTwo : '', [Validators.max(12), Validators.min(0)]],
        timeMiutesSlotTwo: [this.timeMiutesSlotTwo ? this.timeMiutesSlotTwo : '', [Validators.max(59), Validators.min(0)]],
        timeHoursEndSlotTwo: [this.timeHoursEndSlotTwo ? this.timeHoursEndSlotTwo : '', [Validators.max(12), Validators.min(0)]],
        timeMiutesEndSlotTwo: [this.timeMiutesEndSlotTwo ? this.timeMiutesEndSlotTwo : '', [Validators.max(59), Validators.min(0)]],

      });
    }
  }

  getFormattedDate(date) {
    return moment(date).format('YYYY-MM-DD');
  }

  getMaxStartDate() {
    const date: string | null = this.firstFormGroup.controls.endDate.value;
    return date ? new Date(date) : this.maxDate;
  }

  getMinEndDate() {
    const date: string | null = this.firstFormGroup.controls.startDate.value;
    return date ? new Date(date) : this.minDate;
  }

  firstStepSubmit(stepper: MatStepper) {
    // this.selectedGrade = this.firstFormGroup.controls.selectedGrade.value;
    stepper.next();
    //@TODO UNCOMMENT ONCES DONE
    // if (this.firstFormGroup.valid) {
    //   this.startDate = this.getFormattedDate(this.firstFormGroup.controls.startDate.value);
    //   this.endDate = this.getFormattedDate(this.firstFormGroup.controls.endDate.value);
    //   this.getExamBuffferBoard();
    //   this.getCourseList(this.selectedGrade);
    //   const apiBody = {
    //     startDate: this.startDate,
    //     endDate: this.endDate,
    //     name: this.firstFormGroup.controls.examName.value,
    //     schoolInfoId: this.schoolInfoId
    //   };
    //   stepper.next();
      // if (this.editMode || this.examId) {
      //   apiBody['id'] = this.examId;
      //   this.examService.updateExam(apiBody).subscribe((res: any) => {
      //     if (res) {
      //       this.firstFormResponse = res;
      //       this.examId = this.firstFormResponse.id;
      //       stepper.next();
      //     }
      //   },
      //     err => {
      //       this.toastr.error('Please check the data', 'Error', { closeButton: true });
      //       console.log(err);
      //     });
      // } else {
      //   this.staffService.createExam(apiBody).subscribe((res: any) => {
      //     if (res) {
      //       this.firstFormResponse = res;
      //       this.examId = this.firstFormResponse.id;
      //       stepper.next();
      //     }
      //   },
      //     err => {
      //       this.toastr.error('Please check the data', 'Error', { closeButton: true });
      //       console.log(err);
      //     });
      // }
    // }
  }

  getExamCourseDetails() {
    this.examService.getExamCourseDetailsByGradeAndExamId(this.selectedGrade, this.examId).subscribe(
      res => {
        if (res) {
          this.examTable = res;
          this.getCourseList(this.selectedGrade);
          this.displayThree = true;
        }
      }
    );
  }

  getDuration(slotType) {
    if (slotType === 'first') {
      if (this.secondFormGroup.controls.timeHoursSlotOne.value &&
        this.secondFormGroup.controls.timeMiutesSlotOne.value &&
        this.secondFormGroup.controls.timeHoursEndSlotOne.value &&
        this.secondFormGroup.controls.timeMiutesEndSlotOne.value) {
        return ((this.secondFormGroup.controls.timeHoursEndSlotOne.value * 60 + this.secondFormGroup.controls.timeHoursEndSlotOne.value) -
          (this.secondFormGroup.controls.timeHoursSlotOne.value * 60 + this.secondFormGroup.controls.timeMiutesSlotOne.value));
      }
    }
  }

  setTimeSlotValues() {
    this.timeHoursSlotOne = this.secondFormGroup.controls.timeHoursSlotOne.value;
    this.timeMiutesSlotOne = this.secondFormGroup.controls.timeMiutesSlotOne.value;
    this.timeHoursEndSlotOne = this.secondFormGroup.controls.timeHoursEndSlotOne.value;
    this.timeMiutesEndSlotOne = this.secondFormGroup.controls.timeMiutesEndSlotOne.value;

    this.timeHoursSlotTwo = this.secondFormGroup.controls.timeHoursSlotTwo.value;
    this.timeMiutesSlotTwo = this.secondFormGroup.controls.timeMiutesSlotTwo.value;
    this.timeHoursEndSlotTwo = this.secondFormGroup.controls.timeHoursEndSlotTwo.value;
    this.timeMiutesEndSlotTwo = this.secondFormGroup.controls.timeMiutesEndSlotTwo.value;

    this.timeAmPmSlotOne = this.secondFormGroup.controls.timeAmPmSlotOne.value;
    this.timeAmPmEndSlotOne = this.secondFormGroup.controls.timeAmPmEndSlotOne.value;
    this.timeAmPmSlotTwo = this.secondFormGroup.controls.timeAmPmSlotTwo.value;
    this.timeAmPmEndSlotTwo = this.secondFormGroup.controls.timeAmPmEndSlotTwo.value;
  }

  secondStepSubmit(stepper: MatStepper) {
    if (!this.examSlotAdjustmentComp || !this.examSlotAdjustmentComp.checkSlotDataValidity()) {
      console.log("Second step error");
      return;
    }
    if (this.secondFormGroup.valid) {
      const slotOneStart =
        ('0' + this.secondFormGroup.controls.timeHoursSlotOne.value).slice(-2)
        + ('0' + this.secondFormGroup.controls.timeMiutesSlotOne.value).slice(-2);
      const apiBody = [];
      apiBody.push({
        start: slotOneStart,
        recess: false,
        grade: this.selectedGrade,
        status: 'ACTIVE',
        examId: this.examId,
        id: this.initialSlotsApiBody && this.initialSlotsApiBody[0] ? this.initialSlotsApiBody[0].id : 0
      });
      let durationSlotTwo = null;
      let slotTwoStart =
        ('0' + this.secondFormGroup.controls.timeHoursSlotTwo.value).slice(-2)
        + ('0' + this.secondFormGroup.controls.timeMiutesSlotTwo.value).slice(-2);
      durationSlotTwo = this.secondFormGroup.controls.durationMiutesSlotTwo.value;
      apiBody.push({
        start: slotTwoStart,
        duration: durationSlotTwo,
        recess: false,
        grade: this.selectedGrade,
        status: 'ACTIVE',
        examId: this.examId,
        id: this.initialSlotsApiBody && this.initialSlotsApiBody[1] ? this.initialSlotsApiBody[1].id : 0
      });
      if (this.initialSlotsApiBody && this.initialSlotsApiBody.length > 0) {
        if (!this.areEqual(this.initialSlotsApiBody[0], apiBody[0]) || !this.areEqual(this.initialSlotsApiBody[1], apiBody[1])) {
          this.examService.updateExamSlots(apiBody).subscribe(res => {
            if (res) {
              this.setInitialSlotsData(res);
              stepper.next();
            }
          });
        }
      } else {
        this.examService.createExamSlots(apiBody).subscribe((res: any) => {
          if (res) {
            this.setInitialSlotsData(res);
            stepper.next();
          }
        });
      }
    } else {
      console.log('invalid form');
    }
  }

  getCourseList(grade: string) {
    this.staffService.getCourseBySchoolInfoAndGrade(grade).subscribe((res) => {
      if (res) {
        this.selectedGradeCourses = res;
        if (this.examTable.length !== 0) {
          const savedData = this.examTable;
          this.examCreationArray = [];
          const bufferArray1 = [];
          const bufferArray2 = [];
          const bufferArrayCheck = [];
          savedData.forEach(element => {
            bufferArray1.push({
              courseName: element.course.masterSubject,
              courseId: element.course.id,
              date: moment(element.date).format('YYYY-MM-DD'),
              gsdId: element.gsd.id,
              saved: true,
              savedId: element.id,
              fullMarks: element.fullMarks
            });
            bufferArrayCheck.push(element.course.id);
          });
          this.selectedGradeCourses.forEach(element => {
            if (bufferArrayCheck.indexOf(element.id) === -1) {
              bufferArray2.push({
                courseName: element.masterSubject,
                courseId: element.id,
                date: null,
                gsdId: null,
                saved: false,
                savedId: null,
                fullMarks: null
              });
            }
          });
          this.examCreationArray = [...bufferArray1, ...bufferArray2];
        } else {
          this.examCreationArray = [];
          this.selectedGradeCourses.forEach(element => {
            this.examCreationArray.push({
              courseName: element.masterSubject,
              courseId: element.id,
              date: null,
              gsdId: null,
              saved: false,
              savedId: null,
              fullMarks: null
            });
          });
        }
      }
    });
  }
  changed(e, index) {
    if (this.examCreationArray[index].date && this.examCreationArray[index].gsdId) {
      const result1 = this.examCreationArray.filter(element =>
        (element.date === this.examCreationArray[index].date && element.gsdId === this.examCreationArray[index].gsdId));
      if (result1.length > 1) {
        this.toastr.error('Two exams cannot have the same date and slot', 'Error', { closeButton: true });
        setTimeout(() => {
          this.examCreationArray[index].date = null;
          this.examCreationArray[index].gsdId = null;
        }, 500);
      }
    }
  }

  getExamBuffferBoard() {
    this.examDays = [];
    const difference = moment(this.endDate).diff(this.startDate, 'd');
    let day = this.startDate;
    for (let i = 0; i <= difference; i++) {
      if (moment(day).format('ddd') !== 'Sun') {
        this.examDays.push({
          date: moment(day).format('YYYY-MM-DD')
        });
      }
      day = moment(this.startDate).add(i + 1, 'd').format('YYYY-MM-DD');
    }
  }

  getDate(date) {
    return moment(date).format('Do MMM YYYY, dddd');
  }

  finalSubmit(stepper: MatStepper) {
    const apibodyUpdated = [];
    this.examCreationArray.forEach(element => {
      if (element.date && element.gsdId && element.fullMarks && element.courseId) {
        apibodyUpdated.push({
          fullMarks: Number(element.fullMarks),
          gsd: { id: element.gsdId },
          date: element.date,
          id: element.savedId,
          course: { id: element.courseId }
        });
      }
    });
    if (apibodyUpdated.length > 0) {
      this.staffService.createExamCourseDetails(apibodyUpdated, this.examId).subscribe((res) => {
        if (res) {
          this.toastr.success('Exam Creation Completed Sussesfully', 'Success', { closeButton: true });
          stepper.reset();
          this.router.navigate(['/academics/exam']);
        }
      },
        err => {
          this.toastr.error('Something went wrong, Please call support', 'Error', { closeButton: true });
        });
    }
  }

  getStandardList() {
    this.standardService.getStandardListBySchoolId().subscribe((res) => {
      let responseBody: any;
      responseBody = res;
      this.schoolClassList = [];
      responseBody.forEach(element => {
        if (this.baseClassList.indexOf(element.grade) !== -1) {
          this.schoolClassList.push(element.grade);
        }
      });
      const x = (names) => names.filter((v, i) => names.indexOf(v) === i);
      const unique = x(this.schoolClassList);
      this.schoolClassList = unique;
    });
  }

  areEqual(obj1, obj2) {
    return JSON.stringify(obj1) === JSON.stringify(obj2);
  }
}
