import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { SubjectService } from '../../../_service/subject.service';
import { AuthenticationService } from '../../../_service/auth.service';
import { ToastrService } from 'ngx-toastr';
import * as moment from 'moment';
import { GlobalService } from '../../../_service/global.service';

@Component({
  selector: 'app-course-slot-allocation',
  templateUrl: './course-slot-allocation.component.html',
  styles: [
    `
      .course-slot table td {
        padding: 0;
        vertical-align: middle;
      }
    `
  ]
})
export class CourseSlotAllocationComponent implements OnInit, OnChanges {
  @Input() selectedGrade;
  @Input() schoolInfoId;
  @Input() slotsData;
  /***these are exam start and end date***/
  @Input() startDate;
  @Input() endDate;
  @Input() initialDateSlots;
  @Input() activeSchoolClassList;
  initialDateSlotsObj;
  courses = [];
  dateSlotsObj = {};
  dateArray = [];
  selectedCourseIds = [];
  userContext: any;

  constructor(private subjectService: SubjectService,
              private globalService: GlobalService,
              private authenticationService: AuthenticationService,
              private toastr: ToastrService) {}

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    this.updateInitialDatesSlotsObject();
    this.gradeChanged();
    this.updateDatesArray();
    this.updateDatesAndSlots();
  }

  ngOnChanges(changes?: any) {
    if ((changes.initialDateSlots && changes.initialDateSlots.currentValue)) {
      this.updateInitialDatesSlotsObject();
    }
    if ((changes.selectedGrade && changes.selectedGrade.currentValue)) {
      this.gradeChanged();
    } else {
      this.updateDatesArray();
      this.updateDatesAndSlots();
    }

  }

  updateInitialDatesSlotsObject() {
    this.initialDateSlotsObj = {};
    this.initialDateSlots.forEach((dateSlot) => {
      const key = dateSlot.date + dateSlot.gsd.id;
      this.initialDateSlotsObj[key] = dateSlot;
    });
  }

  gradeChanged() {
    this.courses = [];
    this.selectedCourseIds = [];
    this.subjectService.getCoursesBySchoolInfoAndGrade(this.schoolInfoId, this.selectedGrade).subscribe((data) => {
      this.courses = data;
      this.courseChanged(null);
    }, (error) => {
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  courseChanged(slot) {
    if (this.selectedGrade) {
      this.selectedCourseIds = [];
      const dateSlots = this.dateSlotsObj[this.selectedGrade].dateSlots;
      this.selectedCourseIds = dateSlots.map((sl) => {
        if (sl.course.id) {
          return sl.course.id;
        }
      });
      if (slot && slot.course && slot.course.id) {
        slot.fullMarks = 100;
      } else if (slot) {
        slot.fullMarks = null;
      }
    }
  }

  getDateSlots() {
    return this.dateSlotsObj;
  }

  isCourseAlreadySelected(slot, course) {
    if (slot.course && slot.course.id === course.id) {
      return false;
    }
    return this.selectedCourseIds.includes(course.id);
  }

  updateDatesAndSlots() {
    if (this.slotsData) {
      this.slotsData.forEach((slotData) => {
        const grade = slotData.id;
        this.dateSlotsObj[grade] = {};
        this.dateSlotsObj[grade].isSlotOneAviable = slotData.slots && slotData.isActive && slotData.slots[0].isActive;
        this.dateSlotsObj[grade].isSlotTwoAviable = slotData.slots && slotData.isActive && slotData.slots.length > 1
          && slotData.slots[1].isActive;
        this.dateSlotsObj[grade].isSlotsAvailable = true;
        if (!this.dateSlotsObj[grade].isSlotOneAviable && !this.dateSlotsObj[grade].isSlotTwoAviable) {
          this.dateSlotsObj[grade].isSlotsAvailable = false;
          return;
        } else {
          this.updateDateSlots(slotData);
          return;
        }
      });
    }
  }

  updateDatesArray() {
    this.dateArray = [];
    let currentDate = moment(this.startDate);
    const stopDate = moment(this.endDate);
    while (currentDate <= stopDate) {
      this.dateArray.push( moment(currentDate).format('YYYY-MM-DD') );
      currentDate = moment(currentDate).add(1, 'days');
    }
  }

  isDateInBetweenHolidays(date) {
    const holidayList = this.userContext.holidayList;
    for (const holiday of holidayList) {
      console.log();
      if ((new Date(holiday.date).getTime() <= new Date(date).getTime() &&
        new Date(holiday.endDate).getTime() >= new Date(date).getTime())) {
        console.log(date);
        return true;
      }
    }
    return false;
  }

  updateDateSlots(slotData) {
    const dateSlots = [];
    const grade = slotData.id;
    this.dateArray.forEach((date) => {
      const isHoliday = this.isDateInBetweenHolidays(date);
      if (this.dateSlotsObj[grade].isSlotOneAviable) {
        const key = date + slotData.slots[0].gsdId;
        if (this.initialDateSlotsObj[key]) {
          dateSlots.push({
            ...this.initialDateSlotsObj[key],
            formattedDate: moment(date).format('MMM Do, YYYY, dddd'),
            startTime: this.getFormattedTime(slotData.slots[0].startTime),
            endTime: this.getFormattedTime(slotData.slots[0].endTime),
            num: 1,
            gsdId: slotData.slots[0].gsdId,
            isHoliday,
          });
        } else {
          dateSlots.push({
            course: {},
            date: date,
            formattedDate: moment(date).format('MMM Do, YYYY, dddd'),
            startTime: this.getFormattedTime(slotData.slots[0].startTime),
            endTime: this.getFormattedTime(slotData.slots[0].endTime),
            num: 1,
            fullMarks: null,
            gsdId: slotData.slots[0].gsdId,
            isHoliday
          });
        }
      }
      if (this.dateSlotsObj[grade].isSlotTwoAviable) {
        const key = date + slotData.slots[1].gsdId;
        if (this.initialDateSlotsObj[key]) {
          dateSlots.push({
            ...this.initialDateSlotsObj[key],
            formattedDate: moment(date).format('MMM Do, YYYY, dddd'),
            startTime: this.getFormattedTime(slotData.slots[1].startTime),
            endTime: this.getFormattedTime(slotData.slots[1].endTime),
            num: 1,
            gsdId: slotData.slots[1].gsdId,
            isHoliday,
          });
        } else {
          dateSlots.push({
            course: {},
            date: date,
            formattedDate: moment(date).format('MMM Do, YYYY, dddd'),
            startTime: this.getFormattedTime(slotData.slots[1].startTime),
            endTime: this.getFormattedTime(slotData.slots[1].endTime),
            num: 2,
            fullMarks: null,
            gsdId: slotData.slots[1].gsdId,
            isHoliday,
          });
        }
      }
    });
    this.dateSlotsObj[grade].dateSlots = dateSlots;
  }

  getFormattedTime(time) {
    let timeString = '';
    let medirian = 'AM';
    if (time) {
      if (time.hour > 12) {
        timeString += time.hour - 12;
        medirian = 'PM';
      } else {
        timeString += time.hour;
      }
      if (time.minute < 10) {
        timeString += ': 0' + time.minute;
      } else {
        timeString += ': ' + time.minute;
      }
      timeString += ' ' + medirian;
    }

    return timeString;
  }
}
