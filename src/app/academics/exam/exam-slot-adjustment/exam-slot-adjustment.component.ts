import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { GlobalConstantsService } from '../../../_service/global-constants.service';
import { ToastrService } from 'ngx-toastr';
import { GlobalService } from '../../../_service/global.service';
import {isNumeric} from "rxjs/util/isNumeric";

@Component({
  selector: 'app-exam-slot-adjustment',
  templateUrl: './exam-slot-adjustment.component.html',
  styleUrls: ['./exam-slot-adjustment.scss']
})
export class ExamSlotAdjustmentComponent implements OnInit, OnChanges {
  @Input() timeHoursSlotOne: number;
  @Input() timeHoursEndSlotOne: number;
  @Input() timeMiutesSlotOne;
  @Input() timeMiutesEndSlotOne;

  @Input() timeHoursSlotTwo: number;
  @Input() timeHoursEndSlotTwo: number;
  @Input() timeMiutesSlotTwo;
  @Input() timeMiutesEndSlotTwo;

  @Input() timeAmPmSlotOne: string | null;
  @Input() timeAmPmEndSlotOne: string | null;
  @Input() timeAmPmSlotTwo: string | null;
  @Input() timeAmPmEndSlotTwo: string | null;
  @Input() schoolClassList: any[];
  classesNames: any;
  @Input() slotsData = [];
  time:any;
  spinners=false;

  constructor(private globalConstantService: GlobalConstantsService,
              private toastr: ToastrService,
              private globalService: GlobalService) {}

  ngOnInit(): void {
    this.classesNames = this.globalConstantService.getClassWithNames();
  }

  updateSlotsData() {
    const startTimeSlotOne = {hour: this.getHoursBasedOnMedirian(this.timeHoursSlotOne, this.timeAmPmSlotOne), minute: parseInt(this.timeMiutesSlotOne)};
    const endTimeSlotOne = {hour: this.getHoursBasedOnMedirian(this.timeHoursEndSlotOne, this.timeAmPmEndSlotOne), minute: parseInt(this.timeMiutesEndSlotOne)};
    let startTimeSlotTwo = null;
    let endTimeSlotTwo = null;
    if (this.isSlotTwoAdded()) {
      startTimeSlotTwo = {hour: this.getHoursBasedOnMedirian(this.timeHoursSlotTwo, this.timeAmPmSlotTwo), minute: parseInt(this.timeMiutesSlotTwo)};
      endTimeSlotTwo = {hour: this.getHoursBasedOnMedirian(this.timeHoursEndSlotTwo, this.timeAmPmEndSlotTwo), minute: parseInt(this.timeMiutesEndSlotTwo)};
    }
    if (this.slotsData.length > 0) {
      const finalSlotsData = [];
      this.slotsData.forEach((slots) => {
        const sls = [{
          num: 1,
          startTime: startTimeSlotOne,
          endTime: endTimeSlotOne,
          isActive: true,
          gsdId: slots.slots[0] ? slots.slots[0].gsdId: null,
        }];
        if (startTimeSlotTwo) {
          sls.push({
            num: 2,
            startTime: startTimeSlotTwo,
            endTime: endTimeSlotTwo,
            isActive: true,
            gsdId: slots.slots[1] ? slots.slots[1].gsdId: null,
          })
        }
        finalSlotsData.push({
          className: slots.className,
          id: slots.id,
          slots: sls,
          isActive: true,
        })
      });
      this.slotsData = finalSlotsData;
    } else {
      if (this.schoolClassList) {
        this.slotsData = [];
        this.schoolClassList.forEach((cl) => {
          const slots = [{
            num: 1,
            startTime: startTimeSlotOne,
            endTime: endTimeSlotOne,
            isActive: true,
          }];
          if (this.isSlotTwoAdded()) {
            slots.push({
              num: 2,
              startTime: startTimeSlotTwo,
              endTime: endTimeSlotTwo,
              isActive: true,
            })
          }
          this.slotsData.push({
            className: cl,
            id: cl,
            slots: slots,
            isActive: true,
          })
        })
      }
    }
  }

  setSlotsData(data) {
    this.slotsData = Object.assign([], data);
  }

  ngOnChanges(changes?: any) {
    if ((changes.timeHoursSlotOne && (changes.timeHoursSlotOne.currentValue || changes.timeHoursSlotOne.currentValue === 0)) ||
      (changes.timeMiutesSlotOne && (changes.timeMiutesSlotOne.currentValue || changes.timeMiutesSlotOne.currentValue === 0)) ||
      (changes.timeAmPmSlotOne && changes.timeAmPmSlotOne.currentValue) ||

      (changes.timeHoursEndSlotOne && (changes.timeHoursEndSlotOne.currentValue || changes.timeHoursEndSlotOne.currentValue === 0)) ||
      (changes.timeMiutesEndSlotOne && (changes.timeMiutesEndSlotOne.currentValue || changes.timeMiutesEndSlotOne.currentValue === 0)) ||
      (changes.timeAmPmEndSlotOne && changes.timeAmPmEndSlotOne.currentValue) ||

      (changes.timeHoursSlotTwo && (changes.timeHoursSlotTwo.currentValue || changes.timeHoursSlotTwo.currentValue === 0)) ||
      (changes.timeMiutesSlotTwo && (changes.timeMiutesSlotTwo.currentValue || changes.timeMiutesSlotTwo.currentValue === 0)) ||
      (changes.timeAmPmSlotTwo && changes.timeAmPmSlotTwo.currentValue) ||

      (changes.timeHoursEndSlotTwo && (changes.timeHoursEndSlotTwo.currentValue || changes.timeHoursEndSlotTwo.currentValue === 0)) ||
      (changes.timeMiutesEndSlotTwo && (changes.timeMiutesEndSlotTwo.currentValue || changes.timeMiutesEndSlotTwo.currentValue === 0)) ||
      (changes.timeAmPmEndSlotTwo && changes.timeAmPmEndSlotTwo.currentValue)) {
      this.updateSlotsData();
    }
    if (changes.slotsData && changes.slotsData.currentValue) {
      this.slotsData = changes.slotsData.currentValue;
    }
  }

  getHoursBasedOnMedirian(time, medirian) {
    if (time && medirian === 'PM' && time !== 12) {
      time = 12 + time;
    } else if (medirian === 'AM' && time === 12) {
      time = 0;
    }
    return time;
  }

  isSlotOneAdded(): boolean {
    if ((this.timeHoursSlotOne || this.timeHoursSlotOne === 0) && (this.timeHoursEndSlotOne || this.timeHoursEndSlotOne === 0) &&
      (this.timeMiutesSlotOne || this.timeMiutesSlotOne === 0) && (this.timeMiutesEndSlotOne || this.timeMiutesEndSlotOne === 0)) {
      return true;
    }
    return false;
  }

  isSlotTwoAdded(): boolean {
    if((this.timeHoursSlotTwo || this.timeHoursSlotTwo === 0) && (this.timeHoursEndSlotTwo || this.timeHoursEndSlotTwo === 0) &&
      (this.timeMiutesSlotTwo || this.timeMiutesSlotTwo === 0) && (this.timeMiutesEndSlotTwo || this.timeMiutesEndSlotTwo === 0) &&
      this.timeAmPmSlotTwo && this.timeAmPmEndSlotTwo) {
      return true;
    }
    return false;
  }

  getDuration(startTime, endTime) {
    return this.globalService.getDuration(startTime, endTime);
  }

  getDurationString(startTime, endTime) {
    const duration = this.getDuration(startTime, endTime);
    if (duration && duration > 0) {
      if (duration <= 120) {
        return `${duration} mins`
      } else {
        const hr = Math.floor(duration / 60);
        const mins = duration - hr * 60;
        if (mins > 0) {
          return `${hr} hrs ${mins} mins`
        }
        return `${hr} hrs`
      }
    }
    return duration;
  }

  isValidParentSlotOneDuration() {
    const slotOneStartTime = {hour: this.getHoursBasedOnMedirian(this.timeHoursSlotOne, this.timeAmPmSlotOne), minute: this.timeMiutesSlotOne};
    const slotOneEndTime = {hour: this.getHoursBasedOnMedirian(this.timeHoursEndSlotOne, this.timeAmPmEndSlotOne), minute: this.timeMiutesEndSlotOne}
    const slotOneDuration = this.getDuration(slotOneStartTime, slotOneEndTime);
    if (!slotOneDuration || slotOneDuration < 1
      || !this.timeAmPmSlotOne || !this.timeAmPmEndSlotOne
      || this.timeHoursSlotOne < 0 || this.timeHoursEndSlotOne < 0
      || this.timeHoursSlotOne > 12 || this.timeHoursEndSlotOne > 12
      || this.timeMiutesSlotOne >= 60 || this.timeMiutesEndSlotOne >= 60
      || this.timeMiutesSlotOne < 0 || this.timeMiutesEndSlotOne < 0
    ) {
      return false;
    }
    return true;
  }

  slotActiveChanged($event, slot) {
    slot.isActive = $event;
  }

  checkSlotDataValidity() {
    if (!this.isSlotOneAdded()) {
      this.toastr.error('Please add first slot', 'Error', { closeButton: true });
      return false;
    }
    const slotTwoAdded = this.isSlotTwoAdded();
    let isValid = true;
    this.slotsData.forEach((slotData) => {
      if (slotData.slots[0].isActive && this.getDuration(slotData.slots[0].startTime, slotData.slots[0].endTime) <= 0) {
        isValid = false;
        this.toastr.error(`Please enter valid dates for ${slotData.className} in first slot`, 'Error', { closeButton: true });
        return;
      }
      if (this.isSlotTwoAdded() && slotData.slots[1].isActive && this.getDuration(slotData.slots[1].startTime, slotData.slots[1].endTime) <= 0) {
        isValid = false;
        return;
      }
    })
    return isValid;
  }

  getSlotsData() {
    return this.slotsData;
  }
}
