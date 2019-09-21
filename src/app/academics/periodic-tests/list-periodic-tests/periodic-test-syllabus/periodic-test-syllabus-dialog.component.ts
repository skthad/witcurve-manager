import {Component, Inject, OnInit} from '@angular/core';
import * as moment from 'moment';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ToastrService} from 'ngx-toastr';
import {SyllabusService} from '../../../../_service/syllabus.service';
import {SettingsService} from '../../../../_service/settings.service';
import {GlobalService} from '../../../../_service/global.service';

@Component({
  selector: 'app-periodic-tests-syllabus',
  templateUrl: './periodic-test-syllabus-dialog.component.html',
  styles: [`
    .exam-grades-div .header {
      padding: 10px;
    }
    .selected-date {
      border: 1px solid black;
      padding: 3px 5px;
      display: inline-block;
      border-radius: 25px;
      margin-right: 10px;
      margin-bottom: 7px;
      font-size: 12px;
    }
    .grade-course-div {
      padding: 5px;
      position: relative;
    }
    .already-added-syllabus {
      position: absolute;
      top: 3px;
      right: 3px;
      border-bottom: 1px solid #efefef;
    }
    .edit-exam-topics-div {
      margin-top: 10px;
      margin-bottom: 10px;
    }
    .course-content-label {
      border: 1px solid black;
      border-radius: 20px;
      padding: 5px 7px;
      margin-right: 5px;
      margin-bottom: 5px;
    }
    th {
      text-align: center;
    }
    td {
      text-align: center;
      padding: 0;
      vertical-align: middle;
    }
    .grade-course-empty-div {
      background-color: #efefef;
    }
  `]
})
export class PeriodicTestSyllabusDialogComponent implements OnInit {
  test;
  periodicTest;
  periodicTestBindingId;
  periodicTestGrades = [];
  /***All the master subjects in periodicTest***/
  periodicTestMasterSubject = [];
  periodicTestMasterSubjectDisplayNames = {};
  standardsList = [];
  moment = moment;
  topics = [];

  /***Master subjects with courses for a grade***/
  /***
   {
      III: {Mathematics: [{course: courseObj1, ecdId: id}, {course: courseObj2, ecdId: id2}]}
   }
   ***/
  gradesWithMasterSubjects = {};
  isLoading = false;
  isGradeDetails = false;
  selectedDate = 0;
  selectedCourseLabel = '';
  selectedCourse = '';
  selectedCourseId = '';
  selectedMasterSubject = '';
  selectedGrade = '';
  selectedStandardId = '';
  selectedEventId = '';

  isTeachingStaff = false;
  /***Courses that teacher has access***/
  teacherCourseIds = [];
  /***parentCourseContentId: {courseContentObj: {}, children: []}***/
  courseContentObj = {};
  /***id: courseContent***/
  allCourseContents = {};
  parentCourseContentIds = [];
  teacherVisibleDates = [];
  /***This is to show group of dates in  a view at a time***/
  testDatesGroupedList = [];
  maxDatesPerView = 5;

  constructor(
    public dialogRef: MatDialogRef<PeriodicTestSyllabusDialogComponent>,
    private toastr: ToastrService,
    private syllabusService: SyllabusService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  ngOnInit() {
    this.isTeachingStaff = this.data.isTeachingStaff;
    this.test = this.data.test;
    this.periodicTestBindingId = this.test.bindingId;
    this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((data) => {
      this.periodicTest = data;
      if (this.isTeachingStaff) {
        this.periodicTestGrades = this.globalService.returnCommonElementsFromArrays(this.test.grades, this.data.staffGrades);
        for (const standardId of Object.keys(this.data.standardCourseMap)) {
          const standardCourse = this.data.standardCourseMap[standardId];
          for (const course of standardCourse) {
            if (!this.teacherCourseIds.includes(course.id)) {
              this.teacherCourseIds.push(course.id);
            }
          }
        }
        this.standardsList = this.data.staffStandards;
        this.updateTeachersVisibleDates();
        } else {
        this.periodicTestGrades = this.test.grades;
        this.globalService.getStandardListForSchoolInfo().subscribe((standardsList) => {
          this.standardsList = standardsList;
        }, (err) => {
          this.toastr.error(err, 'Error', {closeButton: true});
        });
      }
      this.updateTestDatesGroupList();
    }, (err) => {
      this.toastr.error(err, 'Error', {closeButton: true});
    });
  }

  updateTeachersVisibleDates() {
    this.teacherVisibleDates = [];
    for (const res of this.periodicTest) {
      if (res && res.course && !this.teacherVisibleDates.includes(res.date) && this.periodicTestGrades.includes(res.grade)) {
        if (this.teacherCourseIds.includes(res.course.id)) {
          this.teacherVisibleDates.push(res.date);
        }
      }
    }
  }

  updateTestDatesGroupList() {
    this.testDatesGroupedList = [];
    if (this.test.dateList) {
      const datesList = !this.isTeachingStaff ? this.test.dateList : this.teacherVisibleDates;
      let i = 1;
      let datesGroup = [];
      if (datesList.length > this.maxDatesPerView) {
        datesList.forEach((date, index) => {
          if (i <= this.maxDatesPerView) {
            datesGroup.push(date);
            i++;
            /***For adding last group***/
            if (index === datesList.length - 1) {
              this.testDatesGroupedList.push((datesGroup.slice()));
            }
          } else {
            this.testDatesGroupedList.push((datesGroup.slice()));
            datesGroup = [date];
            i = 2; // bcz one date is already added above
          }
        });
      } else {
        this.testDatesGroupedList = [datesList.slice()];
      }
    }
  }


  dateSelected(date) {
    this.selectedDate = date;
    this.updateTestCourseDetails();
  }

  updateTestCourseDetails() {
    this.periodicTestMasterSubject = [];
    this.periodicTestMasterSubjectDisplayNames = {};
    for (const grade of this.periodicTestGrades) {
      this.gradesWithMasterSubjects[grade] = {};
    }
    for (const res of this.periodicTest) {
      if (res && res.course && this.selectedDate === res.date && this.gradesWithMasterSubjects[res.grade]) {
        const masterSubject = res.course.masterSubject.trim();
        if (!this.periodicTestMasterSubject.includes(masterSubject)) {
          this.periodicTestMasterSubjectDisplayNames[masterSubject] = res.course.masterSubject;
          /***If admin all masterSubjects are added***/
          if (!this.isTeachingStaff) {
            this.periodicTestMasterSubject.push(masterSubject);
          } else {
            /***If teachers checking masterSubjects from teacher standardMap***/
            if (this.teacherCourseIds.includes(res.course.id)) {
              this.periodicTestMasterSubject.push(masterSubject);
            }
          }
        }
        if (!this.isTeachingStaff || (this.isTeachingStaff && this.teacherCourseIds.includes(res.course.id))) {
          if (!this.gradesWithMasterSubjects[res.grade][masterSubject]) {
            this.gradesWithMasterSubjects[res.grade][masterSubject] = [];
          }
          this.gradesWithMasterSubjects[res.grade][masterSubject].push(
            {
              course: {...res.course},
              id: res.id,
              fullMarks: res.fullMarks,
              description: res.description,
              courseContentIds: res.courseContentIds,
              grade: res.grade,
            });
        }
        break;
      }
    }
  }

  isDateAfterToday(date) {
    return new Date(moment().format('YYYY-MM-DD')).getTime() <= new Date(date).getTime();
  }

  openGradeDetails(courseObj) {
    this.isGradeDetails = true;
    this.selectedGrade = courseObj.grade;
    this.selectedEventId = courseObj.id;
    this.selectedCourseLabel = `${courseObj.course.courseCode} (${courseObj.course.displayName})`;
    this.selectedCourse = courseObj.course.courseCode;
    this.selectedCourseId = courseObj.course.id;
    this.selectedMasterSubject = courseObj.course.displayName;
    this.updateCourseDetails(courseObj.courseContentIds);
  }

  closeGradeDetails() {
    this.isGradeDetails = false;
    this.isLoading = false;
    this.selectedGrade = '';
    this.selectedEventId = '';
    this.selectedCourseLabel = '';
    this.selectedCourse = '';
    this.selectedCourseId = '';
    this.selectedMasterSubject = '';
    this.selectedStandardId = '';
    this.allCourseContents = {};
    this.courseContentObj = {};
    this.parentCourseContentIds = [];
    this.topics = [];
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }

  updateCourseDetails(courseContentIds) {
    this.topics = courseContentIds ? courseContentIds : [];
      this.syllabusService.getCourseContentsByCourseForATeacher(this.selectedCourseId).subscribe((res) => {
      this.updateCourseContentObj(res);
    });
  }

  getCourseContentIds() {
    return Object.keys(this.allCourseContents);
  }

  updateCourseContentObj(data) {
    this.allCourseContents = {};
    this.courseContentObj = {};
    this.parentCourseContentIds = [];

    for (const courseContent of data) {
      this.allCourseContents[courseContent.id] = {...courseContent};
      if (courseContent.parentContentId) {
        /***Means this is sub content, eg: 1.1***/
        if (!this.courseContentObj[courseContent.parentContentId]) {
          this.courseContentObj[courseContent.parentContentId] = {
            children: [{...courseContent}]
          };
          this.parentCourseContentIds.push(courseContent.parentContentId);
        } else {
          this.courseContentObj[courseContent.parentContentId].children.push({...courseContent});
        }
      } else {
        /***Means this is parent content, eg: 1 or 2 etc***/
        if (!this.courseContentObj[courseContent.id]) {
          this.courseContentObj[courseContent.id] = {
            courseContent: {...courseContent},
            children: [],
          };
          this.parentCourseContentIds.push(courseContent.id);
        } else {
          /***Means sub content object came before parent content object in the loop***/
          if (!this.courseContentObj[courseContent.id].courseContentObj) {
            this.courseContentObj[courseContent.id].courseContentObj = {...courseContent};
          }
        }
      }
    }
  }

  getParentCourseLabel(parentContentId) {
    return this.courseContentObj[parentContentId].courseContent.index + ') ' +
      this.courseContentObj[parentContentId].courseContent.contentName;
  }

  removeSelectedCourse(id) {
    const t = this.globalService.copyObj(this.topics);
    if (t.includes(id)) {
      const index = t.indexOf(id);
      t.splice(index, 1);
      this.topics = t;
    }
  }

  saveCourses() {
    const courseContents = [];
    for (const courseContent of this.topics) {
      courseContents.push({
        eventId: this.selectedEventId,
        courseContent: {
          id: courseContent
        }
      });
    }
    this.settingsService.unlinkCourseContent(this.selectedEventId).subscribe((res) => {
      if (courseContents.length > 0) {
        this.settingsService.linkCourseContent(courseContents, this.selectedEventId).subscribe((d) => {
          this.toastr.success(`Successfully added syllabus for ${this.selectedCourseLabel}`, 'Success', {closeButton: true});
          this.updatePeriodicTest();
        }, (err) => {
          this.toastr.error(err, 'Error', {closeButton: true});
        });
      } else {
        this.toastr.success(`Successfully updated syllabus for ${this.selectedCourseLabel}`, 'Success', {closeButton: true});
          this.updatePeriodicTest();
      }
    }, (err) => {
      this.toastr.error(err, 'Error', {closeButton: true});
    });
  }

  updatePeriodicTest() {
    this.settingsService.getPeriodicTestEventsByBindingId(this.periodicTestBindingId).subscribe((data) => {
      this.periodicTest = data;
      this.updateTestCourseDetails();
      this.closeGradeDetails();
    });
  }
}
