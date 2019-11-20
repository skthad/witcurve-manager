import { AuthenticationService } from 'src/app/_service/auth.service';
import { Component, OnInit, ViewChild, OnDestroy, Inject } from '@angular/core';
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
import { Subscription } from 'rxjs';
import { ConfirmPopupService } from '../../../shared/confirm-popup/confirm-popup.service';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material';
import {GlobalConstantsService} from '../../../_service/global-constants.service';
import {ReportCardDesignDialogComponent} from '../report-card-desgin-dialog/report-card-design-dialog.component';

@Component({
  selector: 'app-create-exams',
  templateUrl: './create-exams.component.html',
  styleUrls: ['./create-exams.scss']
})
export class CreateExamsComponent implements OnInit, OnDestroy {
  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;
  minDate;
  maxDate;
  displayedColumns: string[] = ['date', 'name', 'weight', 'symbol'];
  selectedDate: any;
  baseClassList = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'LKG', 'UKG', 'NURSERY'];
  schoolClassList: any[] = [];
  /***Based on slots selected this object will be updated***/
  activeSchoolClassList: any[] = [];
  startDate: string;
  endDate: string;
  firstFormResponse: any;
  selectedGrade: any;
  examId: any;
  editMode: any;
  isView = false;
  examName: any;
  grade: any;
  displayOne: boolean;
  displayTwo: boolean;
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
  exam;
  @ViewChild(ExamSlotAdjustmentComponent) examSlotAdjustmentComp: ExamSlotAdjustmentComponent ;
  @ViewChild('stepper') stepper: MatStepper;
  isExamPublished = false;

  viewExamDateswithNumberOfSlots = {};
  /***Contains list of classes in that exam***/
  viewExamClasses = [];
  viewExamDates = [];

  subscriptionList: Subscription[] = [];
  constructor(private _formBuilder: FormBuilder,
              private staffService: StaffService,
              private toastr: ToastrService,
              private examService: ExamService,
              private standardService: StandardService,
              private router: Router,
              private route: ActivatedRoute,
              private globalService: GlobalService,
              private globalConstantService: GlobalConstantsService,
              private authenticationService: AuthenticationService,
              private confirmPopupService: ConfirmPopupService,
              private dialog: MatDialog) {
     }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.subscriptionList.push(
        this.confirmPopupService.confirmDelete.subscribe((data) => {
          if (data.isPublishExam) {
            this.confirmPublishExam(data.id);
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
      this.globalService.getStandardListForSchoolInfo().subscribe((data) => {
        this.updateSchoolClassList(data);
        this.schoolInfoId = localStorage.getItem('schoolInfoId');
        this.minDate = new Date();
        this.maxDate = new Date(this.userContext.currentSessionEndDate);
        this.editMode = this.route.snapshot.queryParamMap.get('edit') === 'true';
        this.isView = this.route.snapshot.queryParamMap.get('isView') === 'true';
        if (this.editMode) {
          this.selectedGrade = this.route.snapshot.queryParamMap.get('grade');
          this.examId = this.route.snapshot.queryParamMap.get('examId');
          this.examService.getExamById(this.examId).subscribe(res => {
            this.exam = res;
            this.firstFormResponse = res;
            this.examId = res.id;
            this.examName = res.name;
            this.startDate = res.startDate;
            this.endDate = res.endDate;
            if (res.status !== 'DRAFT') {
              this.isExamPublished = true;
              if (this.userContext.currentUser.type === 'TEACHING_STAFF') {
                const staffGrades = [];
                if (this.userContext.staffStandards) {
                  for (const st of this.userContext.staffStandards) {
                    if (!staffGrades.includes(st.grade)) {
                      staffGrades.push(st.grade);
                    }
                  }
                }
                this.viewExamClasses = this.globalService.returnCommonElementsFromArrays(staffGrades, res.grades);
              } else {
                this.viewExamClasses = res.grades;
              }
              this.getExamCourseDetails(true);
            } else {
              if (this.userContext.currentUser.type === 'TEACHING_STAFF') {
                this.toastr.error(`You can't add/edit exam`, 'Error', { closeButton: true });
                this.router.navigate(['/academics/exam']);
                return;
              }
              this.isExamPublished = false;
              this.createFirstFormGroup();
              this.getExamSlotsData();
              this.getExamCourseDetails();
              this.displayOne = true;
            }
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

  getDateLabel(date) {
    const d = moment(date).format('MMM Do, YYYY');
    return d;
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
      if (existingGrades[grade] && existingGrades[grade].length > 0) {
        const gsd = existingGrades[grade][0];
        const endTime = this.globalService.addDurationToTime(gsd.start, gsd.duration);
        const slots = [];
        if (gsd.slotOrder === 1) {
          slots.push({
            num: 1,
            startTime: this.globalService.getHoursAndMinsFromTimeString(gsd.start),
            endTime: this.globalService.getHoursAndMinsFromTimeString(endTime),
            isActive: true,
            gsdId: gsd.id,
          });
        } else {
          /***In else means this grade didn't have slot one active, but have slot gsd***/
          slots.push({
            ...slotOneGsd,
            gsdId: null,
            isActive: false,
          });
          /***If gsd for same class and slot 2 exists slot should be added for that grade*/
          slots.push({
            num: 2,
            startTime: this.globalService.getHoursAndMinsFromTimeString(gsd.start),
            endTime: this.globalService.getHoursAndMinsFromTimeString(endTime),
            isActive: true,
            gsdId: gsd.id,
          });
        }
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
        } else if (existingGrades[grade][0].slotOrder === 1) {
          /***If first slot one had gsd, checking for adding 2nd slot as active*/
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
    let isTwoSlotsUpdatedForSameGrade = false;
    /***Checking if slot two has time***/
    let isSlotTwoUpdated = false;

    /***If slot two is available for any grade then these below 2 variables will be updated***/
    let slotOneGsd = null;
    let slotTwoGsd = null;
    if (res && res.length > 0) {
      res.forEach((gsd) => {
        if (!existingGrades[gsd.grade]) {
          existingGrades[gsd.grade] = [];
        }
        existingGrades[gsd.grade].push(gsd);
        if (existingGrades[gsd.grade].length === 2 && !isTwoSlotsUpdatedForSameGrade) {
          isTwoSlotsUpdatedForSameGrade = true;
          isSlotTwoUpdated = true;
          this.updateSlot(existingGrades[gsd.grade][0], 'One');
          this.updateSlot(existingGrades[gsd.grade][1], 'Two');

          const slotOneEnd = this.globalService.addDurationToTime(existingGrades[gsd.grade][0].start,
            existingGrades[gsd.grade][0].duration);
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
      /***Two slots for same grade is not available BUT slot1 and slot2 can be updated for 2 different grades***/
      if (!isTwoSlotsUpdatedForSameGrade) {
        res.forEach((gsd) => {
          if (gsd.slotOrder === 1) {
            if (!slotOneGsd) {
              this.updateSlot(existingGrades[gsd.grade][0], 'One');
              const slotOneEnd = this.globalService.addDurationToTime(existingGrades[gsd.grade][0].start,
                existingGrades[gsd.grade][0].duration);
              slotOneGsd = {
                num: 1,
                startTime: this.globalService.getHoursAndMinsFromTimeString(existingGrades[gsd.grade][0].start),
                endTime: this.globalService.getHoursAndMinsFromTimeString(slotOneEnd),
                isActive: true,
                gsdId: gsd.id,
              };
            }
          } else if (gsd.slotOrder === 2) {
            /***Here we use existingGrades[gsd.grade][0] bcz, this grade does have slot 1 filled***/
            if (!slotTwoGsd) {
              isSlotTwoUpdated = true;
              this.updateSlot(existingGrades[gsd.grade][0], 'Two');
              const slotTwoEnd = this.globalService.addDurationToTime(existingGrades[gsd.grade][0].start,
                existingGrades[gsd.grade][0].duration);
              slotTwoGsd = {
                num: 2,
                startTime: this.globalService.getHoursAndMinsFromTimeString(existingGrades[gsd.grade][0].start),
                endTime: this.globalService.getHoursAndMinsFromTimeString(slotTwoEnd),
                isActive: true,
                gsdId: gsd.id,
              };
            }
          }
        });
      }

      this.updateSlotsData(existingGrades, isSlotTwoUpdated, slotOneGsd, slotTwoGsd);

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
    return val || val === 0;
  }

  createSecondFormGroup(res) {
    if (res && res.length > 0) {
      this.secondFormGroup = this._formBuilder.group({
        timeHoursSlotOne: [this.isValidValue(this.timeHoursSlotOne) ? this.timeHoursSlotOne : '',
          [Validators.required, Validators.max(12), Validators.min(0)]],
        timeHoursEndSlotOne: [this.isValidValue(this.timeHoursEndSlotOne) ? this.timeHoursEndSlotOne : '',
          [Validators.required, Validators.max(12), Validators.min(0)]],
        timeHoursSlotTwo: [this.isValidValue(this.timeHoursSlotTwo) ? this.timeHoursSlotTwo : '',
          [Validators.max(12), Validators.min(0)]],
        timeHoursEndSlotTwo: [this.isValidValue(this.timeHoursEndSlotTwo) ? this.timeHoursEndSlotTwo : '',
          [Validators.max(12), Validators.min(0)]],
        timeMiutesSlotOne: [this.isValidValue(this.timeMiutesSlotOne) ? this.timeMiutesSlotOne : '',
          [Validators.required, Validators.max(59), Validators.min(0)]],
        timeMiutesEndSlotOne: [this.isValidValue(this.timeMiutesEndSlotOne) ? this.timeMiutesEndSlotOne : '',
          [Validators.required, Validators.max(59), Validators.min(0)]],
        timeMiutesSlotTwo: [this.isValidValue(this.timeMiutesSlotTwo) ? this.timeMiutesSlotTwo : '',
          [Validators.max(59), Validators.min(0)]],
        timeMiutesEndSlotTwo: [this.isValidValue(this.timeMiutesEndSlotTwo) ? this.timeMiutesEndSlotTwo : '',
          [Validators.max(59), Validators.min(0)]],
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
      },
      err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
  }

  getSlotLabel(gsd) {
    const stTime = this.globalService.convertTimeValuetoTime(gsd.start);
    const stTimeWithMedirian = this.globalService.addAMorPMtoTime(stTime);
    const endTime = this.globalService.addDurationToTime(stTime, gsd.duration);
    const endTimeWithMedirian = this.globalService.addAMorPMtoTime(endTime);
    return `${stTimeWithMedirian} - ${endTimeWithMedirian}`;
  }

  getArrayBasedOnCount(count) {
    const res = [];
    if (count) {
      for (let i = 0; i < count; i++) {
        res.push(i);
      }
    }
    return res;
  }

  updateDatesArray() {
    this.viewExamDates = [];
    let currentDate = moment(this.startDate);
    const stopDate = moment(this.endDate);
    while (currentDate <= stopDate) {
      this.viewExamDates.push( moment(currentDate).format('YYYY-MM-DD') );
      currentDate = moment(currentDate).add(1, 'days');
    }
    this.viewExamDates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
  }

  updateViewExamCourseDetails(data) {
    this.updateDatesArray();
    for (const res of data) {
      if (!this.viewExamDateswithNumberOfSlots[res.date]) {
        this.viewExamDateswithNumberOfSlots[res.date] = {};
      }
      const obj = {
        gsd: res.gsd,
        course: res.course,
      };
      if (res.course) {
        res.course.fullMarks = res.fullMarks;
      }
      if (res.gsd.slotOrder === 1) {
        if (!this.viewExamDateswithNumberOfSlots[res.date]['slot1']) {
          this.viewExamDateswithNumberOfSlots[res.date]['slot1'] = {};
          this.viewExamDateswithNumberOfSlots[res.date]['slot1']['label'] = this.getSlotLabel(res.gsd);
          this.viewExamDateswithNumberOfSlots[res.date]['slot1']['maxCourses'] = 0;
        }
        if (!this.viewExamDateswithNumberOfSlots[res.date]['slot1'][res.gsd.grade]) {
          this.viewExamDateswithNumberOfSlots[res.date]['slot1'][res.gsd.grade] = obj;
          this.viewExamDateswithNumberOfSlots[res.date]['slot1'][res.gsd.grade]['courses'] = [res.course];
          this.viewExamDateswithNumberOfSlots[res.date]['slot1'][res.gsd.grade]['maxCourses'] = 1;
        } else {
          const maxCourses = this.viewExamDateswithNumberOfSlots[res.date]['slot1'][res.gsd.grade]['maxCourses'] + 1;
          this.viewExamDateswithNumberOfSlots[res.date]['slot1'][res.gsd.grade]['courses'].push(res.course);
          this.viewExamDateswithNumberOfSlots[res.date]['slot1'][res.gsd.grade]['maxCourses'] = maxCourses;
        }
        /***Settings maxCourses in slot1***/
        if (this.viewExamDateswithNumberOfSlots[res.date]['slot1']['maxCourses'] <
          this.viewExamDateswithNumberOfSlots[res.date]['slot1'][res.gsd.grade]['maxCourses']) {
          this.viewExamDateswithNumberOfSlots[res.date]['slot1']['maxCourses'] =
            this.viewExamDateswithNumberOfSlots[res.date]['slot1'][res.gsd.grade]['maxCourses'];
        }
      } else {
        if (!this.viewExamDateswithNumberOfSlots[res.date]['slot2']) {
          this.viewExamDateswithNumberOfSlots[res.date]['slot2'] = {};
          this.viewExamDateswithNumberOfSlots[res.date]['slot2']['label'] = this.getSlotLabel(res.gsd);
          this.viewExamDateswithNumberOfSlots[res.date]['slot2']['maxCourses'] = 0;
        }
        if (!this.viewExamDateswithNumberOfSlots[res.date]['slot2'][res.gsd.grade]) {
          this.viewExamDateswithNumberOfSlots[res.date]['slot2'][res.gsd.grade] = obj;
          this.viewExamDateswithNumberOfSlots[res.date]['slot2'][res.gsd.grade]['courses'] = [res.course];
          this.viewExamDateswithNumberOfSlots[res.date]['slot2'][res.gsd.grade]['maxCourses'] = 1;
        } else {
          const maxCourses = this.viewExamDateswithNumberOfSlots[res.date]['slot2'][res.gsd.grade]['maxCourses'] + 1;
          this.viewExamDateswithNumberOfSlots[res.date]['slot2'][res.gsd.grade]['courses'].push(res.course);
          this.viewExamDateswithNumberOfSlots[res.date]['slot2'][res.gsd.grade]['maxCourses'] = maxCourses;
        }
        /***Settings maxCourses in slot2***/
        if (this.viewExamDateswithNumberOfSlots[res.date]['slot2']['maxCourses'] <
          this.viewExamDateswithNumberOfSlots[res.date]['slot2'][res.gsd.grade]['maxCourses']) {
          this.viewExamDateswithNumberOfSlots[res.date]['slot2']['maxCourses'] =
          this.viewExamDateswithNumberOfSlots[res.date]['slot2'][res.gsd.grade]['maxCourses'];
        }
      }
    }
  }

  getViewExamDateColRowSpan(date) {
    let len = 0;
    if (this.viewExamDateswithNumberOfSlots[date]['slot2']) {
      if (this.viewExamDateswithNumberOfSlots[date]['slot1']['maxCourses']) {
        len = this.viewExamDateswithNumberOfSlots[date]['slot1']['maxCourses'];
      } else {
        len = 1;
      }
      if (this.viewExamDateswithNumberOfSlots[date]['slot2']['maxCourses']) {
        len += this.viewExamDateswithNumberOfSlots[date]['slot2']['maxCourses'];
      } else {
        len += 1;
      }
    } else {
      if (this.viewExamDateswithNumberOfSlots[date]['slot1']['maxCourses']) {
        len = this.viewExamDateswithNumberOfSlots[date]['slot1']['maxCourses'];
      } else {
        len = 1;
      }
    }
    return len;
  }

  getExamCourseDetails(isView = false) {
    this.examService.getExamCourseDetailsByExamId(this.examId).subscribe(
      res => {
        if (res) {
          this.initialDateSlots = res;
          if (isView) {
            this.updateViewExamCourseDetails(res);
          } else {
            for (const data of res) {
              if (data.course) {
                this.examGradeStatus[data.course.grade] = true;
              }
            }
            this.displayThree = true;
          }
        }
      },
      err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
  }

  stepperChanged($event, stepper: MatStepper) {
    if ($event.previouslySelectedIndex < $event.selectedIndex) {
      if ($event.selectedIndex === 1) {
        this.firstStepSubmit();
      } else if ($event.selectedIndex === 2) {
        this.secondStepSubmit(stepper);
        return;
      } else if ($event.selectedIndex === 3) {
        // this.thirdStepSubmit(stepper);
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
    if (!this.firstFormResponse || this.firstFormResponse.startDate !== this.getFormattedDate(this.firstFormGroup.controls.startDate.value)
      || this.firstFormResponse.endDate !== this.getFormattedDate(this.firstFormGroup.controls.endDate.value)) {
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
          this.exam = res;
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
          this.exam = res;
          this.firstFormResponse = res;
          this.examId = this.firstFormResponse.id;
        }
      }, err => {
        console.log(err);
      });
    }
  }

  firstStepSubmit() {
    if (this.firstFormGroup.valid && this.isFirstStepFormAndfirstFormResponseDifferent()) {
      if (this.isFirstStepFormAndfirstFormResponseDifferent()) {
        if (this.isFirstStepFormAndfirstFormResponseDatesDifferent() && this.examId) {
          this.showExamDatesChangeError();
          return;
        }
        this.confirmFirstStepSubmit();
      }
    }
  }

  secondStepSubmit(stepper: MatStepper) {
    if (!this.examSlotAdjustmentComp || !this.examSlotAdjustmentComp.isSlotOneAdded() ||
      !this.examSlotAdjustmentComp.isValidParentSlotOneDuration()) {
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
            this.setInitialSlotsData(res1);
            this.toastr.success('Slots Saved', 'Success', { closeButton: true });
          }, err => {
            this.toastr.error(err, 'Error', { closeButton: true });
            if (stepper) {
              stepper.previous();
            }
          });
        } else {
          this.toastr.success('Slots Saved', 'Success', { closeButton: true });
          this.setInitialSlotsData(res1);
        }
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
        if (stepper) {
          stepper.previous();
        }
      });
    }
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
                marksPublished: false,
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

  publishExam(id, name) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit(
      {data: {id: id, isPublishExam: true},
        completeMessage: `Do you want to publish exam: ${name}`,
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
    const responseBody = data;
    this.schoolClassList = [];
    responseBody.forEach(element => {
      if (this.baseClassList.indexOf(element.grade) !== -1) {
        this.schoolClassList.push(element.grade);
      }
    });
    const x = (names) => names.filter((v, i) => names.indexOf(v) === i);
    const unique = x(this.schoolClassList);
    this.schoolClassList = unique;
  }

  selectCourseSlots(grade) {
    this.selectedGrade = grade;
    console.log(this.selectedGrade);
    const dialogRef = this.dialog.open(CourseAllocationDialogComponent, {
      disableClose: true,
      width: '800px',
      data: {
        selectedGrade: this.selectedGrade,
        schoolInfoId: this.schoolInfoId,
        slotsData: this.slotsData,
        startDate: this.startDate,
        endDate: this.endDate,
        initialDateSlots: this.initialDateSlots,
        activeSchoolClassList: this.activeSchoolClassList,
        examGradeStatus: this.examGradeStatus,
        examId: this.examId,
        userContext: this.userContext,
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.update) {
          this.getExamCourseDetails();
        } else {
          if (result.dateSlots) { this.initialDateSlots = result.dateSlots; }
        }
        if (result.examGradeStatus) { this.examGradeStatus = result.examGradeStatus; }
      }
    });
  }

  setupReportCardDesign(grade) {
    this.selectedGrade = grade;
    const dialogRef = this.dialog.open(ReportCardDesignDialogComponent, {
      disableClose: true,
      width: '1200px',
      data: {
        exam: this.exam,
        grade: this.selectedGrade
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
      }
    });
  }

  getDate(date) {
    return moment(date).format('MMM Do YYYY, dddd');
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

  goToAllExams() {
    this.router.navigate(['/academics/exam/list'], {queryParams : {edit: false}});
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}

@Component({
  selector: 'course-allocation-dialog',
  templateUrl: 'course-allocation-dialog.html',
})
export class CourseAllocationDialogComponent implements OnInit {
  selectedGrade;
  schoolInfoId;
  slotsData;
  startDate;
  endDate;
  initialDateSlots;
  activeSchoolClassList;
  examGradeStatus;
  examId;
  userContext;
  @ViewChild(CourseSlotAllocationComponent) courseSlotAllocationComp: CourseSlotAllocationComponent ;

  constructor(
    public dialogRef: MatDialogRef<CourseAllocationDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    @Inject(MAT_DIALOG_DATA) public data: any) {}

  ngOnInit() {
    this.selectedGrade = this.data.selectedGrade;
    this.schoolInfoId = this.data.schoolInfoId;
    this.slotsData = this.data.slotsData;
    this.startDate = this.data.startDate;
    this.endDate = this.data.endDate;
    this.initialDateSlots = this.data.initialDateSlots;
    this.activeSchoolClassList = this.data.activeSchoolClassList;
    this.examGradeStatus = this.data.examGradeStatus;
    this.examId = this.data.examId;
    this.userContext = this.data.userContext;
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }

  thirdStepSubmit() {
    const courseData = this.getCourseDetailsData(this.courseSlotAllocationComp.getDateSlots());
    console.log(this.examGradeStatus);
    if (courseData.existingCoursesDate.length > 0 || courseData.deleteEcdIds.length > 0) {
      this.examService.createExamCourseDetails(courseData.existingCoursesDate, this.examId).subscribe((res1) => {
        if (courseData.deleteEcdIds.length > 0) {
          this.examService.deleteExamCourseDetailsByIds(courseData.deleteEcdIds).subscribe((res2) => {
            this.toastr.success('Courses Saved', 'Success', { closeButton: true });
            // this.initialDateSlots = res2;
            this.dialogRef.close({update: true, examGradeStatus: this.examGradeStatus});
          }, err => {
            this.toastr.error(err, 'Error', { closeButton: true });
            this.dialogRef.close({dateSlots: res1, examGradeStatus: this.examGradeStatus});
          });
        } else {
          this.toastr.success('Courses Saved', 'Success', { closeButton: true });
          this.initialDateSlots = res1;
          this.dialogRef.close({dateSlots: res1, examGradeStatus: this.examGradeStatus});
        }
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
        this.dialogRef.close({dateSlots: null, examGradeStatus: this.examGradeStatus});
      });
    }
  }

  getCourseDetailsData(dateSlotsObj) {
    const existingCoursesDate = [];
    const deleteEcdIds = [];
    this.examGradeStatus = {};
    Object.keys(dateSlotsObj).forEach((grade) => {
      if (dateSlotsObj[grade].dateSlots) {
        const dateSlots = dateSlotsObj[grade].dateSlots;
        dateSlots.forEach((dateSlot) => {
          dateSlot.selectedCourses.forEach((cou) => {
            if (cou.id) {
              const courseData = {
                'gsd': {
                  'id': dateSlot.gsdId
                },
                'date': dateSlot.date,
                'course': {
                  'id': cou.id
                },
                fullMarks: cou.fullMarks,
                id: null,
              };
              /***This means already existing ecd*/
              if (cou.ecdId) {
                courseData.id = cou.ecdId;
                existingCoursesDate.push(courseData);
                this.examGradeStatus[grade] = true;
              } else {
                this.examGradeStatus[grade] = true;
                existingCoursesDate.push(courseData);
              }
            } else if (cou.ecdId) {
              /***This means already existing ecd*/
              deleteEcdIds.push(cou.ecdId);
            }
          });
        });
      }
    });
    return {
      existingCoursesDate: existingCoursesDate,
      deleteEcdIds: deleteEcdIds,
    };
  }

}
