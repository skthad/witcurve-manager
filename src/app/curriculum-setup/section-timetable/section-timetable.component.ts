import {Component, HostListener, OnInit, ViewChild} from '@angular/core';
import {timeTableData} from './section-timetable-data';

@Component({
    selector: 'app-section-timetable',
    templateUrl: './section-timetable.component.html',
    styleUrls: ['./section-timetable.scss']
})
export class SectionTimetableComponent implements OnInit {
    timeTableData = timeTableData;
    activatedPeriod;
    activatedPeriodCopy;

    constructor() {}

    ngOnInit() {}

    @HostListener('document:click', ['$event'])
    clickedOutside() {
        if (this.activatedPeriod) {
            const index = this.activatedPeriod.timeTableDataIndex;
            const day = this.activatedPeriod.day;

            /*course*/
            this.timeTableData[index].details[day].courseId = this.activatedPeriodCopy.courseId;
            this.timeTableData[index].details[day].courseEdit = false;
            /*teacher*/
            this.timeTableData[index].details[day].teacherId = this.activatedPeriodCopy.teacherId;
            this.timeTableData[index].details[day].teacherEdit = false;
        }
    }

    sendDetailsForToolTip(timeTableDataIndex, day) {
        this.activatedPeriod = {};
        this.activatedPeriod = Object.assign({}, this.timeTableData[timeTableDataIndex].details[day]);
        this.activatedPeriod.timeTableDataIndex = timeTableDataIndex;
        this.activatedPeriod.day = day;
        this.activatedPeriodCopy = Object.assign({}, this.activatedPeriod);
    }

    isCourseAndTeacherAvailable(timeTableDataIndex, day) {
      const details = this.timeTableData[timeTableDataIndex].details[day];
        if (details.courseId && details.teacherId) {
          return true;
        } else {
          return false;
        }
    }

    // @TODO currently sending id, change it to name
    getTeacherName(timeTableDataIndex, day) {
        return this.timeTableData[timeTableDataIndex].details[day].teacherId;
    }

    // @TODO currently sending id, change it to name
    getCourseName(timeTableDataIndex, day) {
        return this.timeTableData[timeTableDataIndex].details[day].courseId;
    }

    getKeysFromObj(obj) {
        return Object.keys(obj);
    }

    clickedOnCourse($event) {
        $event.preventDefault();
        $event.stopPropagation();
    }

    saveSectionDetails($event) {
        $event.preventDefault();
        $event.stopPropagation();

        this.activatedPeriodCopy = Object.assign({}, this.activatedPeriod);

        document.getElementById('monday-header').click();
    }
}
