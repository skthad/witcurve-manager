import { AuthenticationService } from 'src/app/_service/auth.service';
import { Component, OnInit, Input, ViewChild, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import * as moment from 'moment';
import { MatStepper } from '@angular/material/stepper';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { ExamService } from 'src/app/_service/exam.service';
import { StaffService } from 'src/app/_service/staff.service';
import { StandardService } from 'src/app/_service/standard.service';
import { ExamSlotAdjustmentComponent } from '../exam-slot-adjustment/exam-slot-adjustment.component';
import { GlobalService } from '../../../_service/global.service';
import { CourseSlotAllocationComponent } from '../course-slot-allocation/course-slot-allocation.component';
import { forkJoin, Subscription } from 'rxjs';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';

export interface PeriodicElement {
  date: string;
}

const ELEMENT_DATA: PeriodicElement[] = [
];


@Component({
  selector: 'app-create-exams',
  templateUrl: './create-exams.component.html',
  styleUrls: ['./create-exams.scss']
})
export class CreateExamsComponent implements OnInit, OnDestroy {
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
  /***Based on slots selected this object will be updated***/
  activeSchoolClassList: any[] = [];
  apiBody1: any;
  startDate: string;
  endDate: string;
  firstFormResponse: any;
  selectedGrade: any;
  selectedGradeCourses: any;
  examCreationArray: any[] = [];
  examId: any;
  filteredExamCreationArray: any;
  editMode: any;
  examName: any;
  grade: any;
  displayOne: boolean;
  displayTwo: boolean;
  examTable: any[] = [];
  initialDateSlots: any[] = [];
  displayThree: boolean;
  timeHoursSlotOne: number;
  timeHoursEndSlotOne: number;
  timeHoursSlotTwo: number;
  timeHoursEndSlotTwo: number;
  timeMiutesSlotOne;
  timeMiutesEndSlotOne;
  timeMiutesSlotTwo;
  timeMiutesEndSlotTwo;
  isSlotAdjustmentCompleted = false;
  initialSlotsApiBody: any;
  userContext: any;
  schoolInfoId: any;
  timeAmPmSlotOne = 'AM';
  timeAmPmEndSlotOne = 'AM';
  timeAmPmSlotTwo = '';
  timeAmPmEndSlotTwo = '';
  slotsData = [];
  isSecondStepValid = false;
  examGradeStatus = {};
  @ViewChild(ExamSlotAdjustmentComponent) examSlotAdjustmentComp: ExamSlotAdjustmentComponent ;
  @ViewChild(CourseSlotAllocationComponent) courseSlotAllocationComp: CourseSlotAllocationComponent ;
  @ViewChild('stepper') stepper: MatStepper ;
  subscriptionList: Subscription[] = [];

  constructor(private _formBuilder: FormBuilder,
              private staffService: StaffService,
              private toastr: ToastrService,
              private examService: ExamService,
              private standardService: StandardService,
              private router: Router,
              private route: ActivatedRoute,
              private globalService: GlobalService,
              private authenticationService: AuthenticationService,
              private confirmPopupService: ConfirmPopupService) {
     }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.subscriptionList.push(
        this.confirmPopupService.confirmDelete.subscribe((data) => {
          if (data.isPublishExam) {
            this.confirmPublishExam(data.id)
          } else {
            this.confirmFirstStepSubmit(true);
          }
        }),
      );
      this.subscriptionList.push(
        this.confirmPopupService.confirmCancel.subscribe((data) => {
          this.createFirstFormGroup();
          this.stepper.previous();
        }),
      );
      this.globalService.getStandardListForSchoolInfo().subscribe((res) => {
        this.updateSchoolClassList(res);
        this.schoolInfoId = localStorage.getItem('schoolInfoId');
        this.minDate = new Date(this.userContext.currentSessionStartDate);
        this.maxDate = new Date(this.userContext.currentSessionEndDate);
        this.editMode = (this.route.snapshot.queryParamMap.get('edit') == 'true');
        if (this.editMode) {
          this.selectedGrade = this.route.snapshot.queryParamMap.get('grade');
          this.examId = this.route.snapshot.queryParamMap.get('examId');
          this.examService.getExamById(this.examId).subscribe(res => {
            if (res.status !== 'DRAFT') {
              this.toastr.error(`Exam ${res.name} can't be edited`, 'Error', { closeButton: true });
              this.router.navigate(['/academics/exam'], {queryParams : {edit: false}});
              return;
            }
            this.firstFormResponse = res;
            this.examId = res.id;
            this.examName = res.name;
            this.startDate = res.startDate;
            this.endDate = res.endDate;
            this.createFirstFormGroup();
            this.getExamSlotsData();
            this.getExamCourseDetails();
            this.displayOne = true;
          });

        } else {
          this.displayOne = true;
          this.displayThree = true;
          this.createFirstFormGroup();

          this.createSecondFormGroup([]);
          this.displayTwo = true;
        }
      });

    }
  }

  updateSlot(gsd, slotNum) {
    const slotEndTime = this.globalService.addDurationToTime(gsd.start, gsd.duration);

    const slotStartTimeObj = this.globalService.getHoursAndMinsFromTimeString(gsd.start);
    const slotEndTimeObj = this.globalService.getHoursAndMinsFromTimeString(slotEndTime);

    this[`timeHoursSlot${slotNum}`] = slotStartTimeObj.hour <= 12 ? slotStartTimeObj.hour : slotStartTimeObj.hour - 12;
    this[`timeHoursEndSlot${slotNum}`] = slotEndTimeObj.hour <= 12 ? slotEndTimeObj.hour : slotEndTimeObj.hour - 12;

    this[`timeMiutesSlot${slotNum}`] = slotStartTimeObj.minute === 0 ? '00' : slotStartTimeObj.minute;
    this[`timeMiutesEndSlot${slotNum}`] = slotEndTimeObj.minute === 0 ? '00' : slotEndTimeObj.minute;

    this[`timeAmPmSlot${slotNum}`] = this.globalService.getAMorPMfromTime(gsd.start);
    this[`timeAmPmEndSlot${slotNum}`] = this.globalService.getAMorPMfromTime(slotEndTime);
  }

  updateSlotsData(existingGrades, isTwoSlotsUpdated, slotOneGsd, slotTwoGsd) {
    const slotsData = [];
    this.schoolClassList.forEach((grade) => {
      /***If gsd for a class exists slot for that grade should be added*/
      if (existingGrades[grade]) {
        const gsd = existingGrades[grade][0];
        const endTime = this.globalService.addDurationToTime(gsd.start, gsd.duration);
        const slots = [{
          num: 1,
          startTime: this.globalService.getHoursAndMinsFromTimeString(gsd.start),
          endTime: this.globalService.getHoursAndMinsFromTimeString(endTime),
          isActive: true,
          gsdId: gsd.id,
        }];
        /***If gsd for same class and slot 2 exists slot should be added for that grade*/
        if (existingGrades[grade].length > 1) {
          const gsd2 = existingGrades[grade][1];
          const endTime2 = this.globalService.addDurationToTime(gsd2.start, gsd2.duration);
          slots.push({
            num: 2,
            startTime: this.globalService.getHoursAndMinsFromTimeString(gsd2.start),
            endTime: this.globalService.getHoursAndMinsFromTimeString(endTime2),
            isActive: true,
            gsdId: gsd2.id,
          });
        } else {
          /***If first slot had gsd, checking for adding 2nd slot as active*/
          if (isTwoSlotsUpdated) {
            slots.push({
              num: 2,
              startTime: slotTwoGsd.startTime,
              endTime: slotTwoGsd.endTime,
              isActive: false,
              gsdId: null,
            });
          }
        }
        slotsData.push({
          className: grade,
          id: grade,
          slots: slots,
          isActive: true,
        });
      } else {
        /***If no gsd for a class we add existing one gsd and isActive will be false*/
        const slots = [{...slotOneGsd}];
        slots[0].gsdId = null;
        if (isTwoSlotsUpdated) {
          slots.push({...slotTwoGsd});
          slots[1].gsdId = null;
        }
        slotsData.push({
          className: grade,
          id: grade,
          slots: slots,
          isActive: false,
        });
      }
    });
    this.slotsData = Object.assign([], slotsData);
  }

  setInitialSlotsData(res) {
    const existingGrades = {};
    let isTwoSlotsUpdated = false;

    /***If slot two is available for any grade then these below 2 variables will be updated***/
    let slotOneGsd = null;
    let slotTwoGsd = null;
    if (res.length > 0) {
      res.forEach((gsd) => {
        if (!existingGrades[gsd.grade]) {
          existingGrades[gsd.grade] = [];
        }
        existingGrades[gsd.grade].push(gsd);
        if (existingGrades[gsd.grade].length === 2 && !isTwoSlotsUpdated) {
          isTwoSlotsUpdated = true;
          this.updateSlot(existingGrades[gsd.grade][0], 'One');
          this.updateSlot(existingGrades[gsd.grade][1], 'Two');

          const slotOneEnd = this.globalService.addDurationToTime(existingGrades[gsd.grade][0].start, existingGrades[gsd.grade][0].duration);
          const slotTwoStart = existingGrades[gsd.grade][1].start;
          const slotTwoEnd = this.globalService.addDurationToTime(slotTwoStart, existingGrades[gsd.grade][1].duration);

          slotOneGsd = {
            num: 1,
            startTime: this.globalService.getHoursAndMinsFromTimeString(existingGrades[gsd.grade][0].start),
            endTime: this.globalService.getHoursAndMinsFromTimeString(slotOneEnd),
            isActive: true,
          };
          slotTwoGsd = {
            num: 2,
            startTime: this.globalService.getHoursAndMinsFromTimeString(slotTwoStart),
            endTime: this.globalService.getHoursAndMinsFromTimeString(slotTwoEnd),
            isActive: true,
          };
        }
      });
      if (!isTwoSlotsUpdated) {
        res.forEach((gsd) => {
          this.updateSlot(existingGrades[gsd.grade][0], 'One');
          if (!slotOneGsd) {
            const slotOneEnd = this.globalService.addDurationToTime(existingGrades[gsd.grade][0].start, existingGrades[gsd.grade][0].duration);
            slotOneGsd = {
              num: 1,
              startTime: this.globalService.getHoursAndMinsFromTimeString(existingGrades[gsd.grade][0].start),
              endTime: this.globalService.getHoursAndMinsFromTimeString(slotOneEnd),
              isActive: true,
              gsdId: gsd.id,
            };
          }
        });
      }

      this.updateSlotsData(existingGrades, isTwoSlotsUpdated, slotOneGsd, slotTwoGsd);

      this.createSecondFormGroup(res);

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

  isValidValue(val) {
    return this.timeHoursSlotOne || this.timeHoursSlotOne === 0;
  }

  createSecondFormGroup(res) {
    if (res.length > 1) {
      this.secondFormGroup = this._formBuilder.group({
        timeHoursSlotOne: [this.isValidValue(this.timeHoursSlotOne) ? this.timeHoursSlotOne : '', [Validators.required, Validators.max(12), Validators.min(0)]],
        timeHoursEndSlotOne: [this.isValidValue(this.timeHoursEndSlotOne) ? this.timeHoursEndSlotOne : '', [Validators.required, Validators.max(12), Validators.min(0)]],
        timeHoursSlotTwo: [this.isValidValue(this.timeHoursSlotTwo) ? this.timeHoursSlotTwo : '', [Validators.max(12), Validators.min(0)]],
        timeHoursEndSlotTwo: [this.isValidValue(this.timeHoursEndSlotTwo) ? this.timeHoursEndSlotTwo : '', [Validators.max(12), Validators.min(0)]],
        timeMiutesSlotOne: [this.isValidValue(this.timeMiutesSlotOne) ? this.timeMiutesSlotOne : '', [Validators.required, Validators.max(59), Validators.min(0)]],
        timeMiutesEndSlotOne: [this.isValidValue(this.timeMiutesEndSlotOne) ? this.timeMiutesEndSlotOne : '', [Validators.required, Validators.max(59), Validators.min(0)]],
        timeMiutesSlotTwo: [this.isValidValue(this.timeMiutesSlotTwo) ? this.timeMiutesSlotTwo : '', [Validators.max(59), Validators.min(0)]],
        timeMiutesEndSlotTwo: [this.isValidValue(this.timeMiutesEndSlotTwo) ? this.timeMiutesEndSlotTwo : '', [Validators.max(59), Validators.min(0)]],
        timeAmPmSlotOne: [this.timeAmPmSlotOne, [Validators.required]],
        timeAmPmEndSlotOne: [this.timeAmPmEndSlotOne, [Validators.required]],
        timeAmPmSlotTwo: [this.timeAmPmSlotTwo, []],
        timeAmPmEndSlotTwo: [this.timeAmPmEndSlotTwo, []],
      });
    } else {
      this.secondFormGroup = this._formBuilder.group({
        timeHoursSlotOne: ['', [Validators.required, Validators.max(12), Validators.min(0)]],
        timeHoursEndSlotOne: ['', [Validators.required, Validators.max(12), Validators.min(0)]],
        timeMiutesSlotOne: ['', [Validators.required, Validators.max(59), Validators.min(0)]],
        timeMiutesEndSlotOne: ['', [Validators.required, Validators.max(59), Validators.min(0)]],
        timeHoursSlotTwo: ['', [Validators.max(12), Validators.min(0)]],
        timeMiutesSlotTwo: ['', [Validators.max(59), Validators.min(0)]],
        timeHoursEndSlotTwo: ['', [Validators.max(12), Validators.min(0)]],
        timeMiutesEndSlotTwo: ['', [Validators.max(59), Validators.min(0)]],
        timeAmPmSlotOne: ['AM', [Validators.required]],
        timeAmPmEndSlotOne: ['AM', [Validators.required]],
        timeAmPmSlotTwo: [null, []],
        timeAmPmEndSlotTwo: [null, []],
      });
    }
  }

  getExamSlotsData() {
    this.examService.getExamSlotsByExamId(this.examId).subscribe(
      res => {
        this.setInitialSlotsData(res);
        this.displayTwo = true;
      }
    );
  }

  getExamCourseDetails() {
    this.examService.getExamCourseDetailsByExamId(this.examId).subscribe(
      res => {
        if (res) {
          this.initialDateSlots = res;
          console.log(res);
          // this.getCourseList(this.selectedGrade);
          this.displayThree = true;
        }
      },
      err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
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

  stepperChanged($event, stepper: MatStepper) {
    if ($event.previouslySelectedIndex < $event.selectedIndex) {
      if ($event.selectedIndex === 1) {
        this.firstStepSubmit();
      } else if ($event.selectedIndex === 2) {
        this.secondStepSubmit(stepper);
        return;
      } else if ($event.selectedIndex === 3) {
        this.thirdStepSubmit();
      }
    }
  }

  showExamDatesChangeError() {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: {},
      completeMessage: 'If you change dates all the slots created, courses assigned will be deleted', popUpHeader: 'Are you sure'});
  }

  isFirstStepFormAndfirstFormResponseDifferent() {
    if (!this.firstFormResponse ||
      this.firstFormResponse.name !== this.firstFormGroup.controls.examName.value ||
      this.isFirstStepFormAndfirstFormResponseDatesDifferent()) {
      return true;
    }
    return false;
  }

  isFirstStepFormAndfirstFormResponseDatesDifferent() {
    if (!this.firstFormResponse || this.firstFormResponse.startDate !== this.getFormattedDate(this.firstFormGroup.controls.startDate.value) ||
      this.firstFormResponse.endDate !== this.getFormattedDate(this.firstFormGroup.controls.endDate.value)) {
      return true;
    }
    return false;
  }

  confirmFirstStepSubmit(datesChanged = false) {
    this.startDate = this.getFormattedDate(this.firstFormGroup.controls.startDate.value);
    this.endDate = this.getFormattedDate(this.firstFormGroup.controls.endDate.value);
    const apiBody = {
      startDate: this.startDate,
      endDate: this.endDate,
      name: this.firstFormGroup.controls.examName.value,
      schoolInfoId: this.schoolInfoId,
    };
    if (this.editMode || this.examId) {
      apiBody['id'] = this.examId;
      this.examService.updateExam(apiBody).subscribe((res: any) => {
        if (res) {
          this.firstFormResponse = res;
          this.examId = this.firstFormResponse.id;
          if (datesChanged) {
            this.setInitialSlotsData([]);
          }
        }
      }, err => {
        console.log(err);
      });
    } else {
      this.examService.createExam(apiBody).subscribe((res: any) => {
        if (res) {
          this.firstFormResponse = res;
          this.examId = this.firstFormResponse.id;
        }
      },err => {
        console.log(err);
      });
    }
  }

  firstStepSubmit() {
    if (this.firstFormGroup.valid && this.isFirstStepFormAndfirstFormResponseDifferent()) {
      if (this.isFirstStepFormAndfirstFormResponseDifferent()) {
        if (this.isFirstStepFormAndfirstFormResponseDatesDifferent()) {
          this.showExamDatesChangeError();
          return;
        }
        this.confirmFirstStepSubmit();
      }
    }
  }

  secondStepSubmit(stepper: MatStepper) {
    if (!this.examSlotAdjustmentComp || !this.examSlotAdjustmentComp.isSlotOneAdded() || !this.examSlotAdjustmentComp.isValidParentSlotOneDuration()) {
      this.toastr.error(`Please enter valid dates for in first slot`, 'Error', { closeButton: true });
      this.isSecondStepValid = false;
      return;
    }
    if (!this.examSlotAdjustmentComp || !this.examSlotAdjustmentComp.checkSlotDataValidity()) {
      this.isSecondStepValid = false;
      return;
    }
    this.isSecondStepValid = true;
    this.slotsData = Object.assign([], this.examSlotAdjustmentComp.getSlotsData());
    const gsds = this.getGSDsFromSlotsData(this.slotsData);
    if (this.secondFormGroup.valid) {
      this.saveExamSlotCall(gsds, stepper);
    } else {
      console.log('invalid form');
    }
  }

  saveExamSlotCall(gsds, stepper: MatStepper) {
    if (gsds.existingOrNewGsds.length > 0 || gsds.deleteGsdIds.length > 0) {
      this.examService.createExamSlots(gsds.existingOrNewGsds).subscribe((res1) => {
        if (gsds.deleteGsdIds.length > 0) {
          this.examService.deleteExamSlotByGsdIds(gsds.deleteGsdIds).subscribe((res2) => {
            this.setInitialSlotsData(res2);
          }, err => {
            this.toastr.error(err, 'Error', { closeButton: true });
            stepper.previous();
          })
        } else {
          this.setInitialSlotsData(res1);
        }
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
        stepper.previous();
      })
    }
  }

  thirdStepSubmit() {
    const courseData = this.getCourseDetailsData(this.courseSlotAllocationComp.getDateSlots());
    if (courseData.existingCoursesDate.length > 0 || courseData.deleteEcdIds.length > 0) {
      this.examService.createExamCourseDetails(courseData.existingCoursesDate, this.examId).subscribe((res1) => {
        if (courseData.deleteEcdIds.length > 0) {
          this.examService.deleteExamSlotByGsdIds(courseData.deleteEcdIds).subscribe((res2) => {
            this.initialDateSlots = res2;
          }, err => {
            this.toastr.error(err, 'Error', { closeButton: true });
          })
        } else {
          this.initialDateSlots = res1;
        }
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      })
    }
  }

  getCourseDetailsData(dateSlotsObj) {
    const coursesDate = [];
    const existingCoursesDate = [];
    const deleteEcdIds = [];
    this.examGradeStatus = {};
    Object.keys(dateSlotsObj).forEach((grade) => {
      const dateSlots = dateSlotsObj[grade].dateSlots;
      dateSlots.forEach((dateSlot) => {
        const courseData = {
          "gsd": {
            "id": dateSlot.gsdId
          },
          "date": dateSlot.date,
          "course": {
            "id": dateSlot.course.id
          },
          fullMarks: dateSlot.fullMarks,
          id: null,
        }
        /***This means already existing ecd*/
        if (dateSlot.id) {
          if (dateSlot.course.id) {
            courseData.id = dateSlot.id;
            existingCoursesDate.push(courseData);
            this.examGradeStatus[grade] = 'exists';
          } else {
            deleteEcdIds.push(dateSlot.id);
          }
        } else {
          if (dateSlot.course.id) {
            this.examGradeStatus[grade] = 'exists';
            existingCoursesDate.push(courseData);
          }
        }
      })
    })
    return {
      existingCoursesDate: existingCoursesDate,
      deleteEcdIds: deleteEcdIds,
    };
  }

  getGSDsFromSlotsData(slotsData) {
    const existingOrNewGsds = [];
    this.activeSchoolClassList = [];
    const deleteGsdIds = [];
    slotsData.forEach((slots) => {
      if (slots.isActive) {
        if (slots.slots) {
          slots.slots.forEach((slot) => {
            if (slot.isActive) {
              const gsd = {
                start : this.globalService.getTimeInHHMM(slot.startTime),
                duration : this.globalService.getDuration(slot.startTime, slot.endTime),
                grade: slots.id,
                status : 'ACTIVE',
                examId: this.examId,
                slotOrder: slot.num,
                id: slot.gsdId,
              };
              existingOrNewGsds.push(gsd);
              if (!this.activeSchoolClassList.includes(slots.id)) {
                this.activeSchoolClassList.push(slots.id);
              }
            } else if (slot.gsdId) {
              deleteGsdIds.push(slot.gsdId);
            }
          });
        }
      } else {
        if (slots.slots) {
          slots.slots.forEach((slot) => {
            if (slot.gsdId) {
              deleteGsdIds.push(slot.gsdId);
            }
          });
        }
      }
    });
    return {
      existingOrNewGsds: existingOrNewGsds,
      deleteGsdIds: deleteGsdIds
    };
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

  publishExam(id, name) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit(
      {data: {id: id, isPublishExam: true},
        completeMessage: `Do you want to publish ${name}`,
        popUpHeader: 'Publish Exam'});
  }

  confirmPublishExam(id) {
    this.examService.updateExamStatus(id, 'PUBLISHED').subscribe(res => {
      this.toastr.success('Exam published', 'Success', { closeButton: true });
      this.router.navigate(['/academics/exam']);
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  updateSchoolClassList(data) {
    let responseBody = data;
    this.schoolClassList = [];
    responseBody.forEach(element => {
      if (this.baseClassList.indexOf(element.grade) !== -1) {
        this.schoolClassList.push(element.grade);
      }
    });
    const x = (names) => names.filter((v, i) => names.indexOf(v) === i);
    const unique = x(this.schoolClassList);
    this.schoolClassList = unique;
  };

  getDate(date) {
    return moment(date).format('Do MMM YYYY, dddd');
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

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
