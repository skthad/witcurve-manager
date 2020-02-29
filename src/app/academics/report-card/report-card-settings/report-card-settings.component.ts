import {Component, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthenticationService} from '../../../_service/auth.service';
import {ExamService} from '../../../_service/exam.service';
import {ReportCardService} from '../../../_service/report-card.service';
import {ToastrService} from 'ngx-toastr';
import {forkJoin} from 'rxjs';
import {MatDialog} from '@angular/material';
import {ReportCardPreviewComponent} from './report-card-preview/report-card-preview.component';
import {moveItemInArray} from '@angular/cdk/drag-drop';
import {debugOutputAstAsTypeScript} from '@angular/compiler';

@Component({
  selector: 'app-report-card-settings',
  templateUrl: './report-card-settings.component.html',
  styleUrls: ['./report-card-settings.component.scss']
})
export class ReportCardSettingsComponent implements OnInit, OnDestroy {

  subscriptionList = [];
  userContext;

  exam;
  grade;
  examList;
  examRcdListMap;
  schoolInfoId;

  reportCard;
  scholasticCourseForExam;
  nonScholasticCourseForExam;

  object;

  studentDetailsValueEnumNameMap = {
    studentName: 'STUDENT_NAME',
    standard: 'STANDARD',
    admissionId: 'ADMISSION_ID',
    attendance: 'ATTENDANCE',
    dateOfBirth: 'DATE_OF_BIRTH',
    rollNo: 'ROLL_NO',
    motherName: 'MOTHER_NAME',
    fatherName: 'FATHER_NAME',
    place: 'PLACE',
    date: 'DATE'
  };

  studentDetailsEnumValueMap = {
    STUDENT_NAME: 'studentName',
    STANDARD: 'standard',
    ADMISSION_ID: 'admissionId',
    ATTENDANCE: 'attendance',
    DATE_OF_BIRTH: 'dateOfBirth',
    ROLL_NO: 'rollNo',
    MOTHER_NAME: 'motherName',
    FATHER_NAME: 'fatherName',
    PLACE: 'place',
    DATE: 'date'
  };

  studentDetailsValueDisplayNameMap = {
    studentName: 'Student Name',
    standard: 'Standard',
    admissionId: 'Admission ID',
    attendance: 'Attendance',
    dateOfBirth: 'Date of Birth',
    rollNo: 'Roll No',
    motherName: 'Mother Name',
    fatherName: 'Father Name',
    place: 'Place',
    date: 'Date'
  };

  constructor(private router: Router,
              private route: ActivatedRoute,
              private authenticationService: AuthenticationService,
              private examService: ExamService,
              private reportCardService: ReportCardService,
              private toastr: ToastrService,
              private dialog: MatDialog) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      const examId = this.route.snapshot.queryParamMap.get('examId');
      this.getExam(examId);
    }
  }

  getExam(examId) {
    this.subscriptionList.push(
      this.examService.getExamById(examId).subscribe(res => {
        this.exam = res;
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  getExamList() {
    this.subscriptionList.push(
      this.examService.getAllExamsBySchoolInfoAndGrade(this.schoolInfoId, this.grade, this.userContext.currentSessionStartDate,
        this.exam.endDate, ['PUBLISHED']).subscribe(res => {
        this.examList = res['content'].sort((e1, e2) => e1.startDate.localeCompare(e2.startDate));
        this.getReportCardDesignFromExamList();
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  getCoursesForExam() {
    this.subscriptionList.push(
      forkJoin(
        this.reportCardService.getScholasticCourseForReportCard(this.exam.id, this.grade),
        this.reportCardService.getNonScholasticCourseForReportCard(this.exam.id, this.grade))
        .subscribe(([r1, r2]) => {
          this.scholasticCourseForExam = r1;
          this.nonScholasticCourseForExam = r2;
        }, error => {
          this.toastr.error(error, 'Error', {closeButton: true});
        })
    );
  }

  onGradeChange() {
    this.subscriptionList.push(
      this.reportCardService.getReportCardByExamAndGrade(this.exam.id, this.grade).subscribe(res => {
        this.getCoursesForExam();
        this.getExamList();

        // @ts-ignore
        this.reportCard = res[0]; // assuming one for now
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  getReportCardDesignFromExamList() {
    this.examRcdListMap = {};
    const requests = this.examList.map(exam => this.examService.getReportCardDesignByGradeAndExam(exam.id, this.grade));
    this.subscriptionList.push(
      forkJoin(requests).subscribe((res: any[]) => {
        for (let i = 0; i < this.examList.length; i++) {
          this.examRcdListMap[this.examList[i].id] = res[i];
        }
        this.setupObject();
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  get isValid() {
    let isValid = true;

    if (!this.object.title) {
      isValid = false;
      this.object.inValidTitle = true;
    } else {
      this.object.inValidTitle = false;
    }

    // font and spacing validation
    if (!this.object.pageTop) {
      isValid = false;
      this.object.inValidPageTop = true;
    } else {
      this.object.inValidPageTop = false;
    }
    if (!this.object.pageBottom) {
      isValid = false;
      this.object.inValidPageBottom = true;
    } else {
      this.object.inValidPageBottom = false;
    }
    if (!this.object.pageLeft) {
      isValid = false;
      this.object.inValidPageLeft = true;
    } else {
      this.object.inValidPageLeft = false;
    }
    if (!this.object.pageRight) {
      isValid = false;
      this.object.inValidPageRight = true;
    } else {
      this.object.inValidPageRight = false;
    }
    if (!this.object.tableGap) {
      isValid = false;
      this.object.inValidTableGap = true;
    } else {
      this.object.inValidTableGap = false;
    }
    if (!this.object.fontSize) {
      isValid = false;
      this.object.inValidFontSize = true;
    } else {
      this.object.inValidFontSize = false;
    }

    if (this.object.scholastic.selected) {

      const selectedCourses = this.object.scholastic.courses.filter(course => course.selected);
      if (!selectedCourses || selectedCourses.length === 0) {
        isValid = false;
        this.object.scholastic.courseNotSelected = true;
      } else {
        this.object.scholastic.courseNotSelected = false;
      }

      this.object.scholastic.exams.forEach(exam => {

        exam.entries.forEach(entry => {
          if (entry.selected) {

            // validate marks
            if (!entry.marks || entry.marks < 0) {
              entry.isMarksInValid = true;
              isValid = false;
            } else {
              entry.isMarksInValid = false;
            }

            if (!entry.showGrades && !entry.showMarks) {
              entry.isShowGradeMarksInvalid = true;
              isValid = false;
            } else {
              entry.isShowGradeMarksInvalid = false;
            }
          }

          const selectedEntries = this.allManualAndMainEntries.filter(e => e.selected);
          if (selectedEntries && selectedEntries.length === 0) {
            this.object.scholastic.noEntrySelected = true;
            isValid = false;
          } else {
            this.object.scholastic.noEntrySelected = false;
          }

        });
      });
    }

    if (this.object.nonScholastic.selected) {

      const selectedCourses = this.object.nonScholastic.courses.filter(course => course.selected);
      if (!selectedCourses || selectedCourses.length === 0) {
        isValid = false;
        this.object.nonScholastic.courseNotSelected = true;
      } else {
        this.object.nonScholastic.courseNotSelected = false;
      }

      const selectedEntries = this.object.nonScholastic.exams.filter(e => e.selected);
      if (!selectedEntries || selectedEntries.length === 0) {
        isValid = false;
        this.object.nonScholastic.noEntrySelected = true;
      } else {
        this.object.nonScholastic.noEntrySelected = false;
      }
    }

    if (this.object.note.selected) {
      if (!this.object.note.note) {
        isValid = false;
        this.object.note.inValid = true;
      } else {
        this.object.note.inValid = false;
      }
    }

    return isValid;
  }

  createUpdateReportCard() {
    if (this.isValid) {
      this.subscriptionList.push(
        this.reportCardService.createOrUpdateReportCard(this.reportCardToSave).subscribe(res => {
          // @ts-ignore
          this.reportCard = res;
          this.toastr.success('Report Card updated!', 'Success', {closeButton: true});
          this.setupObject();
        }, error => {
          this.toastr.error(error, 'Error', {closeButton: true});
        })
      );
    } else {
      this.toastr.error('Invalid selection, please check and clear warning', 'Error', {closeButton: true});
    }
  }

  get reportCardToSave() {
    let nonScholasticOrder = 1;

    return {
      id: this.object.id,
      title: this.object.title,
      grade: this.grade,
      examId: this.exam.id,
      scholasticCourses: this.object.scholastic.selected ? this.object.scholastic.courses
        .filter(course => course.selected).map(course => {
          return {
            id: course.id,
            selected: true,
          };
        }) : undefined,
      scholasticDetails: this.object.scholastic.selected ? this.allManualAndMainEntries
        .filter(entry => entry.selected).map(entry => {
          return {
            showGrades: entry.showGrades,
            showMarks: entry.showMarks,
            marksNormalisation: entry.marks,
            header: entry.header,
            reportCardDesignId: entry.id,
            scholasticOrder: entry.scholasticOrder,
          };
        }) : undefined,
      nonScholasticCourses: this.object.nonScholastic.selected ? this.object.nonScholastic.courses
        .filter(course => course.selected).map(course => {
          return {
            id: course.id
          };
        }) : undefined,
      nonScholasticDetails: this.object.nonScholastic.selected ? this.object.nonScholastic.exams
        .filter(entry => entry.selected).map(entry => {
          return {
            header: entry.title,
            reportCardDesignId: entry.rcdId,
            nonScholasticOrder: nonScholasticOrder++,
          };
        }) : undefined,
      showAttributes: this.object.showAttributes,
      showRemarks: this.object.showRemarks,
      showOverallMarks: this.object.showOverallMarks,
      showOverallGrade: this.object.showOverallGrade,
      showAttendance: this.object.showAttendance,
      pageTop: this.object.pageTop,
      pageBottom: this.object.pageBottom,
      pageLeft: this.object.pageLeft,
      pageRight: this.object.pageRight,
      tableGap: this.object.tableGap,
      fontSize: this.object.fontSize,
      studentDetails: this.object.studentDetails.filter(sd => sd.selected)
        .map(sd => this.studentDetailsValueEnumNameMap[sd.fieldName]),
      note: this.object.note.selected ? this.object.note.note : null
    };
  }

  get allManualAndMainEntries() {
    let entries = [];
    let i = 1;
    if (this.object.scholastic.exams && this.object.scholastic.exams.length > 0) {
      this.object.scholastic.exams.forEach(exam => {
        if (exam.entries && exam.entries.length > 0) {
          exam.entries.forEach(entry => {
            entry.header = exam.title;
            entry.scholasticOrder = i++;
          });
          entries = entries.concat(exam.entries);
        }
      });
    }
    return entries;
  }

  getMainAndManualEntriesFromRcd(examId) {
    const entries = this.examRcdListMap[examId].filter(rcd => (rcd.fieldType === 'MAIN' && rcd.selected)
      || rcd.fieldType === 'MANUAL_ENTRY' || rcd.fieldType === 'TOTAL')
      .map(rcd => {
        return {...rcd, selected: false, order: rcd.fieldType === 'TOTAL' ? 1000 : rcd.order};
      }).sort((rcd1, rcd2) => rcd1.order - rcd2.order);
    return entries;
  }

  getRcdIdForNonScholastic(examId) {
    const entry = this.examRcdListMap[examId].find(rcd => rcd.fieldType === 'NON_SCHOLASTIC' && rcd.selected);
    return entry ? entry.id : undefined;
  }

  setupObject() {
    // @ts-ignore
    this.setupObjectCommon();
    if (this.reportCard) {

      this.object.title = this.reportCard.title;
      // report card already exists
      let selectedScholasticCoursesIds = [];
      let selectedNonScholasticCoursesIds = [];
      if (this.reportCard.scholasticCourses && this.reportCard.scholasticCourses.length > 0) {
        selectedScholasticCoursesIds = this.reportCard.scholasticCourses.map(course => course.id);
      }
      if (this.reportCard.nonScholasticCourses && this.reportCard.nonScholasticCourses.length > 0) {
        selectedNonScholasticCoursesIds = this.reportCard.nonScholasticCourses.map(course => course.id);
      }

      this.object.id = this.reportCard.id;

      this.object.scholastic.courses.forEach(course => {
        if (selectedScholasticCoursesIds.indexOf(course.id) > -1) {
          course['selected'] = true;
        } else {
          selectedScholasticCoursesIds.push(course.id);
        }
      });
      this.object.scholastic.courses.sort((a, b) => {
        return selectedScholasticCoursesIds.indexOf(a.id) - selectedScholasticCoursesIds.indexOf(b.id);
      });

      if (this.object.nonScholastic.courses) {
        this.object.nonScholastic.courses.forEach(course => {
          if (selectedNonScholasticCoursesIds.indexOf(course.id) > -1) {
            course['selected'] = true;
          } else {
            selectedNonScholasticCoursesIds.push(course.id);
          }
        });
        this.object.nonScholastic.courses.sort((a, b) => {
          return selectedNonScholasticCoursesIds.indexOf(a.id) - selectedNonScholasticCoursesIds.indexOf(b.id);
        });
      } else {
        this.object.nonScholastic.selected = false;
      }

      if (this.reportCard.scholasticDetails && this.reportCard.scholasticDetails.length > 0) {
        this.reportCard.scholasticDetails.forEach(detail => {
          this.object.scholastic.exams.forEach(exam => {
            const entry = exam.entries.find(e => detail.reportCardDesignId === e.id);
            if (entry) {
              entry['selected'] = true;
              entry['showGrades'] = detail.showGrades;
              entry['showMarks'] = detail.showMarks;
              entry['marks'] = detail.marksNormalisation;
              exam['title'] = detail.header;
            }
          });
        });
      } else {
        this.object.scholastic.selected = false;
      }

      if (this.reportCard.nonScholasticDetails && this.reportCard.nonScholasticDetails.length > 0) {
        let nonScholasticOrder = 1;
        this.reportCard.nonScholasticDetails.forEach(detail => {
          const entry = this.object.nonScholastic.exams.find(e => detail.reportCardDesignId === e.rcdId);
          if (entry) {
            entry['selected'] = true;
            entry['title'] = detail.header;
            entry['nonScholasticOrder'] = nonScholasticOrder++;
          }
        });
      } else {
        this.object.nonScholastic.selected = false;
      }

      if (this.showRemarksEnabled) {
        this.object.showRemarks = this.reportCard.showRemarks;
      } else {
        this.object.showRemarks = false;
      }

      if (this.attributesAvailable) {
        this.object.showAttributes = this.reportCard.showAttributes;
      } else {
        this.object.showAttributes = false;
      }

      this.object.showOverallMarks = this.reportCard.showOverallMarks;
      this.object.showOverallGrade = this.reportCard.showOverallGrade;
      this.object.showAttendance = this.reportCard.showAttendance;
      this.object.pageTop = this.reportCard.pageTop;
      this.object.pageBottom = this.reportCard.pageBottom;
      this.object.pageLeft = this.reportCard.pageLeft;
      this.object.pageRight = this.reportCard.pageRight;
      this.object.tableGap = this.reportCard.tableGap;
      this.object.fontSize = this.reportCard.fontSize;

      if (this.reportCard.note) {
        this.object.note.selected = true;
        this.object.note.note = this.reportCard.note;
      }
    }

    if (this.reportCard && this.reportCard.studentDetails && this.reportCard.studentDetails.length > 0) {
      this.reportCard.studentDetails.reverse();
      this.reportCard.studentDetails.forEach(sd => {
        const index =  this.findWithAttr(this.object.studentDetails, 'fieldName', this.studentDetailsEnumValueMap[sd]);
        const studentDetail = this.object.studentDetails[index];
        studentDetail.selected = true;
        this.object.studentDetails.splice(index, 1);
        this.object.studentDetails.unshift(studentDetail);
      });
    }

    if (!this.nonScholasticCoursesPresent) {
      this.object.nonScholastic.selected = false;
    }
    if (!this.scholasticCoursesPresent) {
      this.object.scholastic.selected = false;
    }

    this.updateMarks();
  }

  setupObjectCommon() {
    this.object = {};

    this.object = {
      id: undefined,
      title: undefined,
      scholastic: this.scholasticSection,
      nonScholastic: this.nonScholasticSection,
      showRemarks: false,
      showAttributes: false,
      showOverallMarks: false,
      showOverallGrade: false,
      showAttendance: false,
      note: {
        selected: false,
        note: null,
      },
      pageTop: 1.0,
      pageBottom: 1.0,
      pageLeft: 1.5,
      pageRight: 1.5,
      tableGap: 0.5,
      fontSize: 11,
      studentDetails: Object.keys(this.studentDetailsValueDisplayNameMap).map(field => {
        return {
          selected: false,
          fieldName: field,
          displayName: this.studentDetailsValueDisplayNameMap[field]
        };
      })
    };
  }

  get scholasticSection() {
    const scholastic = {
      selected: true,
      courses: this.scholasticCourseForExam.slice(),
      exams: this.examList.map(exam => {
        return {
          name: exam.name,
          title: null,
          entries: this.getMainAndManualEntriesFromRcd(exam.id),
        };
      }),
      total: 0,
    };

    scholastic.exams = scholastic.exams.filter(exam => exam.entries && exam.entries.length > 0);
    return scholastic;
  }

  get nonScholasticSection() {
    return {
      selected: true,
      courses: this.nonScholasticCourseForExam.slice(),
      exams: this.examList.filter(exam => this.getRcdIdForNonScholastic(exam.id)).map(exam => {
        return {
          name: exam.name,
          rcdId: this.getRcdIdForNonScholastic(exam.id),
          title: null,
          selected: false
        };
      }),
    };
  }

  get scholasticCoursesPresent() {
    return this.object.scholastic.courses && this.object.scholastic.courses.length > 0
      && this.allManualAndMainEntries && this.allManualAndMainEntries.length > 1;
  }

  get nonScholasticCoursesPresent() {
    return this.object.nonScholastic.courses && this.object.nonScholastic.courses.length > 0;
  }

  get attributesAvailable() {
    const attributes = this.attributes;
    return attributes ? attributes.selected : false;
  }

  get showRemarksEnabled() {
    const remarksEnabled = this.examRcdListMap[this.exam.id] ? this.examRcdListMap[this.exam.id].find(rcd => rcd.fieldType === 'REMARKS')
      : undefined;
    return remarksEnabled ? remarksEnabled.selected : false;
  }

  get attributes() {
    const rcd = this.examRcdListMap[this.exam.id];
    if (rcd) {
      return rcd.find(item => item.fieldType === 'ATTRIBUTES');
    }
  }

  updateMarks() {
    let total = 0;
    this.object.scholastic.exams.forEach(exam => {
      const totalField = exam.entries.find(entry => entry.selected && entry.fieldType === 'TOTAL');
      if (totalField) {
        total += totalField.marks;
      } else {
        exam.entries.forEach(entry => {
          if (entry.selected) {
            total += entry.marks;
          }
        });
      }
    });
    this.object.scholastic.total = total;
  }

  preview() {
    if (this.isValid) {
      const dialogRef = this.dialog.open(ReportCardPreviewComponent, {
        width: '900px',
        data: {
          object: this.object,
          grade: this.grade,
          examId: this.exam.id,
          attributes: this.attributes,
        }
      });
    } else {
      this.toastr.error('Invalid selection, please check and clear warning', 'Error', {closeButton: true});
    }
  }

  dragStudentDetail(event) {
    moveItemInArray(this.object.studentDetails, event.previousIndex, event.currentIndex);
  }

  dragScholasticSubject(event) {
    moveItemInArray(this.object.scholastic.courses, event.previousIndex, event.currentIndex);
  }

  dragNonScholasticSubject(event) {
    moveItemInArray(this.object.nonScholastic.courses, event.previousIndex, event.currentIndex);
  }

  findWithAttr(array, attr, value) {
    for (let i = 0; i < array.length; i += 1) {
      if (array[i][attr] === value) {
        return i;
      }
    }
    return -1;
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach(s => s.unsubscribe());
    this.subscriptionList = [];
  }
}
