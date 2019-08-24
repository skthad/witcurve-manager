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
  deleteEcdIds = {};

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
      if (!this.initialDateSlotsObj[key]) {
        this.initialDateSlotsObj[key] = dateSlot;
        this.initialDateSlotsObj[key]['selectedCourses'] = [{id: dateSlot.course.id, fullMarks: dateSlot.fullMarks, ecdId: dateSlot.id}];
      } else {
        this.initialDateSlotsObj[key]['selectedCourses'].push({id: dateSlot.course.id, fullMarks: dateSlot.fullMarks, ecdId: dateSlot.id});
      }
    });
  }

  gradeChanged() {
    this.courses = [];
    this.selectedCourseIds = [];
    this.subjectService.getCoursesBySchoolInfoAndGrade(this.schoolInfoId, this.selectedGrade).subscribe((data) => {
      this.courses = data;
      this.courseChanged(null, null);
    }, (error) => {
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  /*
  * selectedCourseIndex is index of the course in slot.selectedCourseIndex array
  * */
  courseChanged(slot, selectedCourseIndex) {
    if (this.selectedGrade) {
      this.selectedCourseIds = [];
      const dateSlots = this.dateSlotsObj[this.selectedGrade].dateSlots;
      dateSlots.map((sl) => {
        sl.selectedCourses.map((cou) => {
          if (cou.id) {
            this.selectedCourseIds.push(cou.id);
          }
        });
      });
      if (selectedCourseIndex !== null) {
        if (slot && slot.selectedCourses[selectedCourseIndex].id) {
          slot.selectedCourses[selectedCourseIndex].fullMarks = 100;
          slot.showAnotherCourseBtn = true;
        } else if (slot) {
          slot.selectedCourses[selectedCourseIndex].fullMarks = null;
          slot.showAnotherCourseBtn = false;
        }
      }
    }
  }

  /*
  * selectedCourseIndex is index of the course in slot.selectedCourseIndex array
  * */
  deleteCourse(slot, selectedCourseIndex, courseId) {
    if (this.selectedCourseIds.includes(courseId)) {
      const index = this.selectedCourseIds.indexOf(courseId);
      this.selectedCourseIds.splice(index, 1);
    }

    if (slot.selectedCourses.length > 1) {
      if (slot.selectedCourses[selectedCourseIndex].ecdId) {
        if (!this.deleteEcdIds[slot.date]) {
          this.deleteEcdIds[slot.date] = [];
        }
        this.deleteEcdIds[slot.date].push(slot.selectedCourses[selectedCourseIndex].ecdId);
      }
      slot.selectedCourses.splice(selectedCourseIndex, 1);
    } else {
      slot.selectedCourses[selectedCourseIndex].id = null;
      slot.selectedCourses[selectedCourseIndex].fullMarks = null;
    }
    if (!slot.selectedCourses[slot.selectedCourses.length - 1].id) {
      slot.showAnotherCourseBtn = false;
    } else {
      slot.showAnotherCourseBtn = true;
    }
  }

  addAnotherCourse(slot) {
    slot.showAnotherCourseBtn = false;
    slot.selectedCourses.push({id: null, fullMarks: null});
  }

  getDateSlots() {
    Object.keys(this.deleteEcdIds).map((date) => {
      this.deleteEcdIds[date].map((ecdId) => {
        this.dateSlotsObj[this.selectedGrade].dateSlots.map((slot) => {
          if (slot.date === date) {
            slot.selectedCourses.push({
              id: null,
              fullMarks: null,
              ecdId: ecdId,
            });
          }
        });
      });
    });
    return this.dateSlotsObj;
  }

  isCourseAlreadySelected(slot, selectedCourse, course) {
    if (selectedCourse.id === course.id) {
      return false;
    }
    const selectedCourseIds = slot.selectedCourses.map((c) => c.id);
    return selectedCourseIds.includes(course.id);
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
      if ((new Date(holiday.date).getTime() <= new Date(date).getTime() &&
        new Date(holiday.endDate).getTime() >= new Date(date).getTime())) {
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
            showAnotherCourseBtn: true,
          });
        } else {
          dateSlots.push({
            course: {},
            selectedCourses: [{id: null, fullMarks: null}],
            date: date,
            formattedDate: moment(date).format('MMM Do, YYYY, dddd'),
            startTime: this.getFormattedTime(slotData.slots[0].startTime),
            endTime: this.getFormattedTime(slotData.slots[0].endTime),
            num: 1,
            fullMarks: null,
            gsdId: slotData.slots[0].gsdId,
            isHoliday,
            showAnotherCourseBtn: false,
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
            showAnotherCourseBtn: true,
          });
        } else {
          dateSlots.push({
            course: {},
            selectedCourses: [{id: null, fullMarks: null}],
            date: date,
            formattedDate: moment(date).format('MMM Do, YYYY, dddd'),
            startTime: this.getFormattedTime(slotData.slots[1].startTime),
            endTime: this.getFormattedTime(slotData.slots[1].endTime),
            num: 2,
            fullMarks: null,
            gsdId: slotData.slots[1].gsdId,
            isHoliday,
            showAnotherCourseBtn: false,
          });
        }
      }
    });
    this.dateSlotsObj[grade].dateSlots = dateSlots;
    console.log(dateSlots);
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
