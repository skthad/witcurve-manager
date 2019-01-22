import {Component, HostListener, OnInit, ViewChild} from '@angular/core';
import {SchoolService} from '../../_service/school.service';

@Component({
    selector: 'app-section-timetable',
    templateUrl: './section-timetable.component.html',
    styleUrls: ['./section-timetable.scss']
})
export class SectionTimetableComponent implements OnInit {
    timeTableList = {};
    activatedPeriod;
    activatedPeriodCopy;
    schoolDaysList = [];

    constructor(private schoolService: SchoolService) {}

    ngOnInit() {
      this.getSCDList();
    }

    getSCDList() {
      // TODO change the below standardId based on class, section selection
      this.schoolService.getSCDByStandardId(5)
        .subscribe((data) => {
          this.updateTimetableList(data);
        });
    }

    updateTimetableList(data) {
      const returnData = {};
      for (const dt of data) {
        const startTime = dt['gsd']['startTime'];
        if (!returnData[startTime]) {
          returnData[startTime] = {};
          returnData[startTime].label = `${startTime} - ${dt['gsd']['duration']}`;
        }
        if (!returnData[startTime].details) {
          returnData[startTime].details = {};
        }
        const dayOfWeek = dt.dayOfWeek;
        if (this.schoolDaysList.indexOf(dayOfWeek) === -1) {
          this.schoolDaysList.push(dayOfWeek);
        }
        const teacherObj = dt.courseTeacher;
        returnData[startTime].details[dayOfWeek] = {
          'courseId': (teacherObj && teacherObj.course) ? teacherObj.course.id : null,
          'courseCode': (teacherObj && teacherObj.course) ? teacherObj.course.courseCode : null,
          'teacherId': (teacherObj && teacherObj.teacher) ? teacherObj.teacher.id : null,
          'teacherName': (teacherObj && teacherObj.teacher) ? `${teacherObj.teacher.firstName} ${teacherObj.teacher.lastName}` : null,
          'courseEdit': false,
          'teacherEdit': false
        };
      }
      this.validateTimeTableList(returnData);
    }

    /*
      For some day, for particular slot, course and teacher can be missing, have to add for that
    */
    validateTimeTableList(data) {
      for (const period of Object.keys(data)) {
        const dates = Object.keys(data[period]['details']);
        const unique = this.schoolDaysList.filter((o) => dates.indexOf(o) === -1);
        for (const day of unique) {
          data[period]['details'][day] = {
            'courseId': null,
            'teacherId': null,
            'courseCode': null,
            'teacherName': null,
            'courseEdit': false,
            'teacherEdit': false
          };
        }
      }
      this.timeTableList = JSON.parse(JSON.stringify(data));
      console.log(this.timeTableList);
    }

    @HostListener('document:click', ['$event'])
    clickedOutside() {
        if (this.activatedPeriod) {
            const period = this.activatedPeriod.period;
            const day = this.activatedPeriod.day;

            /*course*/
            this.timeTableList[period].details[day].courseId = this.activatedPeriodCopy.courseId;
            this.timeTableList[period].details[day].courseEdit = false;
            /*teacher*/
            this.timeTableList[period].details[day].teacherId = this.activatedPeriodCopy.teacherId;
            this.timeTableList[period].details[day].teacherEdit = false;
        }
    }

    sendDetailsForToolTip(period, day) {
        this.activatedPeriod = {};
        this.activatedPeriod = Object.assign({}, this.timeTableList[period].details[day]);
        this.activatedPeriod.period = period;
        this.activatedPeriod.day = day;
        this.activatedPeriodCopy = Object.assign({}, this.activatedPeriod);
    }

    isCourseAndTeacherAvailable(period, day) {
      const details = this.timeTableList[period].details[day];
        if ((details.courseId || details.courseId === 0) && (details.teacherId || details.teacherId === 0)) {
          return true;
        } else {
          return false;
        }
    }

    getTeacherName(period, day) {
        return this.timeTableList[period].details[day].teacherName;
    }

    getCourseName(period, day) {
        return this.timeTableList[period].details[day].courseCode;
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

        document.getElementById('timetable-th-0').click();
    }
}
