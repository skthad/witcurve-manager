import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { SubjectService } from '../../../_service/subject.service';
import { MatTableDataSource } from '@angular/material';
import { AuthenticationService } from '../../../_service/auth.service';
import { ToastrService } from 'ngx-toastr';
import * as moment from 'moment';
import { GlobalService } from '../../../_service/global.service';

@Component({
  selector: 'app-course-slot-allocation',
  templateUrl: './course-slot-allocation.component.html',
  styleUrls: ['./course-slot-allocation.scss']
})
export class CourseSlotAllocationComponent implements OnChanges {
  @Input() selectedGrade;
  @Input() schoolInfoId;
  @Input() slotsData;
  @Input() startDate;
  @Input() endDate;
  courses = [];
  dateSlots = [];
  isSlotsAvailable = true;
  dateArray = [];
  isSlotOneAviable = true;
  isSlotTwoAviable = true;
  nonSelectedCourses = [];
  selectedCourseIds = [];

  constructor(private subjectService: SubjectService,
              private globalService: GlobalService,
              private toastr: ToastrService) {}

  ngOnChanges(changes?: any) {
    if ((changes.selectedGrade && changes.selectedGrade.currentValue)) {
      this.gradeChanged();
    }
    this.updateDatesArray();
    this.updateDatesAndSlots();
  }

  gradeChanged() {
    this.courses = [];
    this.selectedCourseIds = [];
    this.subjectService.getCoursesBySchoolInfoAndGrade(this.schoolInfoId, this.selectedGrade).subscribe((data) => {
      this.courses = data;
    }, (error) => {
      console.log(error);
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  courseChanged() {
    this.selectedCourseIds = [];
    this.selectedCourseIds = this.dateSlots.map((slot) => {
      if (slot.course) {
        return slot.course.id;
      }
    })
  }

  getDateSlots() {
    return this.dateSlots;
  }

  isCourseAlreadySelected(slot, course) {
    if (slot.course && slot.course.id === course.id) {
      return false;
    }
    return this.selectedCourseIds.includes(course.id);
  }

  updateDatesAndSlots() {
    if (this.slotsData) {
      this.isSlotOneAviable = true;
      this.isSlotTwoAviable = true;
      this.isSlotsAvailable = true;
      this.slotsData.forEach((slotData) => {
        if (slotData.id === this.selectedGrade) {
          this.isSlotOneAviable = slotData.slots && slotData.isActive && slotData.slots[0].isActive;
          this.isSlotTwoAviable = slotData.slots && slotData.isActive && slotData.slots.length > 1 && slotData.slots[1].isActive;
          if (!this.isSlotOneAviable && !this.isSlotTwoAviable) {
            this.isSlotsAvailable = false;
            return;
          } else {
            this.updateDateSlots(slotData);
            return;
          }
        }
      });
    }
  }

  updateDatesArray() {
    this.dateArray = [];
    let currentDate = moment(this.startDate);
    let stopDate = moment(this.endDate);
    while (currentDate <= stopDate) {
      this.dateArray.push( moment(currentDate).format('YYYY-MM-DD') );
      currentDate = moment(currentDate).add(1, 'days');
    }
  }

  updateDateSlots(slotData) {
    this.dateSlots = [];
    this.dateArray.forEach((date) => {
      if (this.isSlotOneAviable) {
        this.dateSlots.push({
          course: null,
          date: date,
          formattedDate: moment(date).format('MMM Do, YYYY'),
          startTime: this.getFormattedTime(slotData.slots[0].startTime),
          endTime: this.getFormattedTime(slotData.slots[0].endTime),
          num: 1,
          gsdId: slotData.slots[0].gsdId,
        })
      }
      if (this.isSlotTwoAviable) {
        this.dateSlots.push({
          course: null,
          date: date,
          formattedDate: moment(date).format('MMM Do, YYYY'),
          startTime: this.getFormattedTime(slotData.slots[1].startTime),
          endTime: this.getFormattedTime(slotData.slots[1].endTime),
          num: 2,
          gsdId: slotData.slots[1].gsdId,
        })
      }
    })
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
