import { StandardService } from './../../_service/standard.service';
import { StaffService } from './../../_service/staff.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import * as moment from 'moment';
import { MatStepper } from '@angular/material/stepper';
import { MatTableDataSource } from '@angular/material/table';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { ExamService } from 'src/app/_service/exam.service';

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
  secondSlot: boolean;
  timeHoursSlotOne: number;
  timeHoursSlotTwo: number;
  timeMiutesSlotOne: number;
  timeMiutesSlotTwo: number;
  durationMiutesSlotOne: any;
  durationMiutesSlotTwo: any;
  initialSlotsApiBody: any;
  constructor(private _formBuilder: FormBuilder,
    private staffService: StaffService, private toastr: ToastrService,
    private examService: ExamService,
    private standardService: StandardService, private router: Router, private route: ActivatedRoute) { }

  ngOnInit() {
    this.editMode = this.route.snapshot.queryParamMap.get('edit');
    console.log('typeOf(this.editMode)', typeof (this.editMode));
    if (this.editMode === 'true') {
      this.selectedClass = this.route.snapshot.queryParamMap.get('grade');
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
    if (this.editMode === 'true') {
      this.examService.getExamSlotsByGradeAndExamId(this.selectedClass, this.examId).subscribe(
        res => {
          if (res.length > 0) {
            this.initialSlotsApiBody = [];
            console.log(res);
          this.slotOneGsdId = +res[0].id;
          this.timeHoursSlotOne = +res[0].start.slice(2);
          this.timeMiutesSlotOne = +res[0].start.slice(-2);
          this.durationMiutesSlotOne = res[0].duration;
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
            console.log('lenght > 1');
            
            this.slotTwoGsdId = +res[1].id;
            this.timeHoursSlotTwo = +res[1].start.slice(2);
            this.timeMiutesSlotTwo = +res[1].start.slice(-2);
            this.durationMiutesSlotTwo = res[1].duration;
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
            id : this.slotOneGsdId,
            name: 'Slot 1'
          });
          if (this.slotTwoGsdId) {
            this.slotList.push({
              id : this.slotTwoGsdId,
              name: 'Slot 2'
            });
          }
          }
          // this.createSecondFormGroup([]);
          this.displayTwo = true;
        }
      );
    } else {
      this.createSecondFormGroup([]);
      this.displayTwo = true;
    }
  }

  createFirstFormGroup() {
    this.firstFormGroup = this._formBuilder.group({
      examName: [this.examName ? this.examName : '', Validators.required],
      startDate: [this.startDate ? new Date(this.startDate) : '', Validators.required],
      endDate: [this.endDate ? new Date(this.endDate) : '', Validators.required],
      selectedGrade: [this.selectedGrade ? this.selectedGrade : '', Validators.required]
    });
  }

  createSecondFormGroup(res) {
    console.log('res > 1', res);
    if (res.length > 1) {
      this.secondFormGroup = this._formBuilder.group({
        timeHoursSlotOne: [this.timeHoursSlotOne ? this.timeHoursSlotOne : '', [Validators.required, Validators.max(23), Validators.min(0)]],
        timeHoursSlotTwo: [this.timeHoursSlotTwo ? this.timeHoursSlotTwo : '', [Validators.required, Validators.max(23), Validators.min(0)]],
        timeMiutesSlotOne: [this.timeMiutesSlotOne ? this.timeMiutesSlotOne : '', [Validators.required, Validators.max(59), Validators.min(0)]],
        timeMiutesSlotTwo: [this.timeMiutesSlotTwo ? this.timeMiutesSlotTwo : '', [Validators.required, Validators.max(59), Validators.min(0)]],
        durationMiutesSlotOne: [this.durationMiutesSlotOne ? this.durationMiutesSlotOne : '', Validators.required],
        durationMiutesSlotTwo: [this.durationMiutesSlotTwo ? this.durationMiutesSlotTwo : '', Validators.required]
      });
      this.secondSlot = true;
      console.log('lenght > 1');
    } else {
      this.secondFormGroup = this._formBuilder.group({
        timeHoursSlotOne: [this.timeHoursSlotOne ? this.timeHoursSlotOne : '', [Validators.required, Validators.max(23), Validators.min(0)]],
        timeMiutesSlotOne: [this.timeMiutesSlotOne ? this.timeMiutesSlotOne : '', [Validators.required, Validators.max(59), Validators.min(0)]],
        durationMiutesSlotOne: [this.durationMiutesSlotOne ? this.durationMiutesSlotOne : '', Validators.required]
      });
    }
    console.log(this.secondFormGroup.controls);
  }

  getFormattedDate(date) {
    return moment(date).format('YYYY-MM-DD');
  }

  firstStepSubmit(stepper: MatStepper) {
    if (this.firstFormGroup.valid) {
      const apiBody = {
        startDate: this.startDate,
        endDate: this.endDate,
        name: this.firstFormGroup.controls.examName.value,
        grade: this.selectedGrade,
        schoolInfoId: 1
      };
      this.startDate = this.getFormattedDate(this.firstFormGroup.controls.startDate.value);
      this.endDate = this.getFormattedDate(this.firstFormGroup.controls.endDate.value);
      this.selectedGrade = this.firstFormGroup.controls.selectedGrade.value;
      this.getExamBuffferBoard();
      this.getCourseList(this.selectedGrade);
      if (this.editMode === 'true' || this.examId) {
        apiBody['id'] = this.examId;
        this.examService.updateExam(apiBody).subscribe((res: any) => {
          if (res) {
            this.firstFormResponse = res;
            this.examId = this.firstFormResponse.id;
            stepper.next();
          }
        },
          err => {
            this.toastr.error('Please check the data', 'Error', { closeButton: true });
            console.log(err);
          });
      } else {
        this.staffService.createExam(apiBody).subscribe((res: any) => {
          if (res) {
            this.firstFormResponse = res;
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
  }

  getExamCourseDetails() {
    this.examService.getExamCourseDetailsByGradeAndExamId(this.selectedGrade, this.examId).subscribe(
      res => {
        console.log(res);
        if (res) {
          this.examTable = res;
          this.getCourseList(this.selectedGrade);
          this.displayThree = true;
        }
      }
    );
  }

  addSecondSlot() {
    if (!this.secondSlot) {
      this.secondFormGroup.addControl('timeHoursSlotTwo', new FormControl('', [Validators.required, Validators.max(23), Validators.min(0)]));
      this.secondFormGroup.addControl('timeMiutesSlotTwo', new FormControl('', [Validators.required, Validators.max(59), Validators.min(0)]));
      this.secondFormGroup.addControl('durationMiutesSlotTwo', new FormControl('', Validators.required));
      this.secondSlot = true;
      console.log(this.secondFormGroup.controls);
    }
  }

  removeSecondSlot() {
    if (this.secondSlot) {
      this.secondSlot = false;
      this.secondFormGroup.removeControl('timeHoursSlotTwo');
      this.secondFormGroup.removeControl('timeMiutesSlotTwo');
      this.secondFormGroup.removeControl('durationMiutesSlotTwo');
    }
    console.log(this.secondFormGroup.controls);
    if (this.initialSlotsApiBody.length > 1) {
      this.examService.deleteExamSlotById(this.initialSlotsApiBody[1].id).subscribe(
        res => {
          console.log('deleted');
        }
      );
    }
  }

  secondStepSubmit(stepper: MatStepper) {
    if (this.secondFormGroup.valid) {
      const slotOneStart =
        ('0' + this.secondFormGroup.controls.timeHoursSlotOne.value).slice(-2)
        + ('0' + this.secondFormGroup.controls.timeMiutesSlotOne.value).slice(-2);
        const durationSlotOne = this.secondFormGroup.controls.durationMiutesSlotOne.value;
        const apiBody = [];
        apiBody.push({
          start: slotOneStart,
          duration: durationSlotOne,
          recess: false,
          grade: this.selectedGrade,
          status: 'ACTIVE',
          examId: this.examId,
          id: this.initialSlotsApiBody[0].id ? this.initialSlotsApiBody[0].id : 0
        });
        let slotTwoStart = null;
        let durationSlotTwo = null;
        if (this.secondSlot) {
         slotTwoStart =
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
          id: this.initialSlotsApiBody[1] ? this.initialSlotsApiBody[1].id : 0
        });
        }
        if (this.initialSlotsApiBody.length > 0) {
          if (!this.areEqual(this.initialSlotsApiBody[0], apiBody[0]) || !this.areEqual(this.initialSlotsApiBody[1], apiBody[1])) {
            this.examService.updateExamSlots(apiBody).subscribe(res => {
                      if (res) {
                        if (res.length > 0) {
                          this.initialSlotsApiBody = [];
                          console.log(res);
                        this.slotOneGsdId = +res[0].id;
                        this.timeHoursSlotOne = +res[0].start.slice(2);
                        this.timeMiutesSlotOne = +res[0].start.slice(-2);
                        this.durationMiutesSlotOne = res[0].duration;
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
                          this.durationMiutesSlotTwo = res[1].duration;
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
                      }
                        this.slotList = [];
                        this.slotOneGsdId = res[0].id;
                        this.slotTwoGsdId = res.length > 1 ? res[1].id : null;
                        this.slotList.push({
                          id : this.slotOneGsdId,
                          name: 'Slot 1'
                        });
                        if (this.slotTwoGsdId) {
                          this.secondSlot = true;
                          this.slotList.push({
                            id : this.slotTwoGsdId,
                            name: 'Slot 2'
                          });
                        }
                        stepper.next();
                      }
                    });
          }
        } else {
          this.examService.createExamSlots(apiBody).subscribe((res: any) => {
                if (res) {
                  if (res.length > 0) {
                    this.initialSlotsApiBody = [];
                    console.log(res);
                  this.slotOneGsdId = +res[0].id;
                  this.timeHoursSlotOne = +res[0].start.slice(2);
                  this.timeMiutesSlotOne = +res[0].start.slice(-2);
                  this.durationMiutesSlotOne = res[0].duration;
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
                    this.secondSlot = true;
                    this.slotTwoGsdId = +res[1].id;
                    this.timeHoursSlotTwo = +res[1].start.slice(2);
                    this.timeMiutesSlotTwo = +res[1].start.slice(-2);
                    this.durationMiutesSlotTwo = res[1].duration;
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
                }
                  this.slotOneGsdId = res[0].id;
                  this.slotTwoGsdId = res.length > 1 ? res[1].id : null;
                  this.slotList.push({
                                id : this.slotOneGsdId,
                                name: 'Slot 1'
                              });
                              if (this.slotTwoGsdId) {
                                this.slotList.push({
                                  id : this.slotTwoGsdId,
                                  name: 'Slot 2'
                                });
                              }
                              stepper.next();
                }
              });
        }
      // if (this.editMode === 'true') {
      //   let noUpdate = false;
      //   if (this.initialSlotsApiBody.length > 0) {
      //     const apiCompare = apiBody;
      //     apiCompare[0].id = this.initialSlotsApiBody[0].id;
      //     if (apiBody.length > 1 && this.initialSlotsApiBody.length > 1) {
      //       apiCompare[1].id = this.initialSlotsApiBody[1].id;
      //     }
      //     noUpdate = this.areEqual(apiCompare, this.initialSlotsApiBody);
      //     console.log('noUpdate', noUpdate);
      //   }
      //   // this.examService.deleteExamSlotsByGradeAndExamId(this.selectedClass, this.examId).subscribe(
      //   //   res => {
      //   //     console.log('deleted');
      //   //   }
      //   // );
      //   if (noUpdate) {
      //     stepper.next();
      //   } else {
      //     if (apiBody.length === this.initialSlotsApiBody.length) {
      //       this.examService.updateExam(apiBody).subscribe(res => {
      //         if (res) {
      //           this.slotList = [];
      //           this.slotOneGsdId = res[0].id;
      //           this.slotTwoGsdId = res.length > 1 ? res[1].id : null;
      //           this.slotList.push({
      //             id : this.slotOneGsdId,
      //             name: 'Slot 1'
      //           });
      //           if (this.slotTwoGsdId) {
      //             this.slotList.push({
      //               id : this.slotTwoGsdId,
      //               name: 'Slot 2'
      //             });
      //           }
      //           stepper.next();
      //         }
      //       });
      //     } else {
            
      //     }
      //   }
      // } else {
      //   this.examService.createExamSlots(apiBody).subscribe((res: any) => {
      //     if (res) {
      //       this.slotOneGsdId = res[0].id;
      //       this.slotTwoGsdId = res.length > 1 ? res[1].id : null;
      //       stepper.next();
      //       // this.secondFormGroup.reset();
      //     }
      //   });
      // }
    } else {
      console.log('invalid form');
    }
  }

  getCourseList(grade) {
    this.staffService.getCourseBySchoolInfoAndGrade(grade).subscribe((res) => {
      if (res) {
        console.log('this.examCreationArray', this.examCreationArray);
        this.selectedGradeCourses = res;
        console.log('selectedGradeCourses', this.selectedGradeCourses);
        if (this.examTable.length !== 0) {
          const savedData = this.examTable;
          console.log('savedData', savedData);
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
          // get elements not in buffer array into excreation array;
          this.selectedGradeCourses.forEach(element => {
            if (bufferArrayCheck.indexOf(element.id) === -1) {
              // this.examCreationArray.push({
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
          console.log('this.examCreationArray', this.examCreationArray);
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
          console.log('this.examCreationArray else', this.examCreationArray);
        }
      }
    });
  }
  changed(e, index) {
    console.log('changed');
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
          date: day
        });
      }
      day = moment(this.startDate).add(i + 1, 'd').format('YYYY-MM-DD');
    }
    this.dataSource = new MatTableDataSource(this.examDays);
  }

  getDate(date) {
    return moment(date).format('Do MMM YYYY, dddd');
  }

  finalSubmit(stepper: MatStepper) {
    const apibodyNew = [];
    const apibodyUpdated = [];
    this.examCreationArray.forEach(element => {
      if (element.date && element.gsdId && element.fullMarks && element.courseId) {
        if (element.saved === true) {
          apibodyUpdated.push({
            fullMarks: Number(element.fullMarks),
            gsd: { id: element.gsdId },
            date: element.date,
            id: element.savedId,
            course: { id: element.courseId }
          });
        } else {
          apibodyNew.push({
            fullMarks: Number(element.fullMarks),
            gsd: { id: element.gsdId },
            date: element.date,
            course: { id: element.courseId }
          });
        }
      }
    });
    if (apibodyUpdated.length > 0) {
      console.log('apibodyUpdated', apibodyUpdated);
      this.staffService.updateExamCourseDetails(apibodyUpdated, this.examId).subscribe((res) => {
        console.log('apibodyUpdated res', res);
      });
    }
    if (apibodyNew.length === 0) {
      this.toastr.error('Please fill the required details', 'Error', { closeButton: true });
    } else {
      // createExamCourseDetails POST
      console.log('apibodyNew', apibodyNew);
      this.staffService.createExamCourseDetails(apibodyNew, this.examId).subscribe((res) => {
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
