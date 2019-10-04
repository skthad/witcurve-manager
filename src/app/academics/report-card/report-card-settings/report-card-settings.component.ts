import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthenticationService} from '../../../_service/auth.service';
import {ExamService} from '../../../_service/exam.service';
import {ReportCardService} from '../../../_service/report-card.service';
import {ToastrService} from 'ngx-toastr';
import {forkJoin} from 'rxjs';

@Component({
  selector: 'app-report-card-settings',
  templateUrl: './report-card-settings.component.html',
  styleUrls: ['./report-card-settings.component.scss']
})
export class ReportCardSettingsComponent implements OnInit {

  subscriptionList = [];
  userContext;

  exam;
  grade;
  examList;
  examRcdListMap;
  schoolInfoId;

  reportCardFields: any = {};
  reportCard = {
    'id': 1,
    'title': 'title',
    'grade': 'IX',
    'examId': 1045,
    'scholasticCourses': [
      {
        'id': 1025,
        'schoolInfoId': 1000,
        'grade': 'IX',
        'masterSubject': 'Mathematics',
        'courseType': 'SCHOLASTIC',
        'courseCode': 'MA009',
        'description': 'Basic Mathematics',
        'elective': false,
        'mandatory': true,
        'contentPublished': true,
        'active': true,
        'displayName': 'Mathematics'
      },
      {
        'id': 1026,
        'schoolInfoId': 1000,
        'grade': 'IX',
        'masterSubject': 'Telugu',
        'courseType': 'SCHOLASTIC',
        'courseCode': 'TE009',
        'description': 'Second language',
        'elective': true,
        'mandatory': false,
        'contentPublished': false,
        'active': true,
        'displayName': 'Telugu'
      },
      {
        'id': 1027,
        'schoolInfoId': 1000,
        'grade': 'IX',
        'masterSubject': 'English',
        'courseType': 'SCHOLASTIC',
        'courseCode': 'EN009',
        'description': 'First language',
        'elective': false,
        'mandatory': true,
        'active': true,
        'displayName': 'English'
      },
      {
        'id': 1031,
        'schoolInfoId': 1000,
        'grade': 'IX',
        'masterSubject': 'Physics',
        'courseType': 'SCHOLASTIC',
        'courseCode': 'PH009',
        'description': 'Science',
        'elective': false,
        'mandatory': true,
        'active': true,
        'displayName': 'Physics'
      }
    ],
    'nonScholasticCourses': [
      {
        'id': 1029,
        'schoolInfoId': 1000,
        'grade': 'IX',
        'masterSubject': 'Biology',
        'courseType': 'NON_SCHOLASTIC',
        'courseCode': 'BI009',
        'description': 'Science',
        'elective': false,
        'mandatory': false,
        'active': true,
        'displayName': 'Biology'
      },
      {
        'id': 1030,
        'schoolInfoId': 1000,
        'grade': 'IX',
        'masterSubject': 'Chemistry',
        'courseType': 'NON_SCHOLASTIC',
        'courseCode': 'CH009',
        'description': 'Science',
        'elective': false,
        'mandatory': false,
        'active': true,
        'displayName': 'Chemistry'
      },
      {
        'id': 1035,
        'schoolInfoId': 1000,
        'grade': 'IX',
        'masterSubject': 'Economics',
        'courseType': 'NON_SCHOLASTIC',
        'courseCode': 'EC009',
        'description': 'Social Studies',
        'elective': false,
        'mandatory': false,
        'active': true,
        'displayName': 'Economics'
      }
    ],
    'nonScholasticRcds': [
      {
        'id': 81,
        'selected': true
      }
    ],
    'scholasticDetails': [
      {
        'id': 1,
        'showGrades': true,
        'showMarks': true,
        'marksNormalisation': 100.0,
        'header': 'Term 1',
        'reportCardDesignId': 69
      },
      {
        'id': 2,
        'showGrades': true,
        'showMarks': true,
        'marksNormalisation': 100.0,
        'header': 'Term 1',
        'reportCardDesignId': 70
      },
      {
        'id': 3,
        'showGrades': true,
        'showMarks': true,
        'marksNormalisation': 100.0,
        'header': 'Term 1',
        'reportCardDesignId': 67
      }
    ],
    'nonScholasticHeaderMap': {
      '81': 'Term1'
    },
    'showAttributes': true,
    'showRemarks': true,
    'showOverallMarks': true,
    'showOverallGrade': true,
    'showAttendance': true
  };
  scholasticCourseForExam;
  nonScholasticCourseForExam;

  defaultObject = {
    scholastic: {
      selected: true,
      courseDTOs: [],
      exams: [{
        id: 0,
        name: '',
        title: '',
        entries: [],
        total: {}
      }]
    },
    nonScholastic: {
      selected: true,
      courseDTOs: [],
      exams: [{
        id: 0,
        name: '',
        title: '',
        entries: [],
        total: {}
      }]
    },
    showMarks: true,
    showAttendance: true,
    showAttributes: true,
  };

  object;

  constructor(private router: Router,
              private route: ActivatedRoute,
              private authenticationService: AuthenticationService,
              private examService: ExamService,
              private reportCardService: ReportCardService,
              private toastr: ToastrService) {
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
      })
    );
  }

  getExamList() {
    this.subscriptionList.push(
      this.examService.getAllExamsBySchoolInfoAndGrade(this.schoolInfoId, this.grade, this.userContext.currentSessionStartDate,
        this.exam.endDate, ['PUBLISHED']).subscribe(res => {
        this.examList = res['content'];
        this.getReportCardDesignFromExamList();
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
        })
    );
  }

  onGradeChange() {
    this.reportCardService.getReportCardByExamAndGrade(this.exam.id, this.grade).subscribe(res => {
      this.getCoursesForExam();
      this.getExamList();

      // @ts-ignore
      this.reportCard = res;
    });
  }

  getReportCardDesignFromExamList() {
    this.examRcdListMap = {};
    const requests = this.examList.map(exam => this.examService.getReportCardDesignByGradeAndExam(exam.id, this.grade));
    forkJoin(requests).subscribe((res: any[]) => {
      for (let i = 0; i < this.examList.length; i++) {
        this.examRcdListMap[this.examList[i].id] = res[i];
      }
      this.setupObject();
    });
  }

  get isValid() {
    return true;
  }

  createUpdateReportCard() {
    if (this.isValid) {
      this.reportCardService.createOrUpdateReportCard(this.reportCardToSave).subscribe(res => {
        // @ts-ignore
        this.reportCard = res;
        this.setupObject();
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      });
    }
  }

  get reportCardToSave() {
    return {
      title: 'title', // todo: confirm
      grade: this.grade,
      examId: this.exam.id,
      scholasticCourses: this.object.scholastic.courses.filter(course => course.selected).map(course => {
        return {
          id: course.id
        };
      }),
      scholasticDetails: this.allManualAndMainEntries.filter(entry => entry.selected).map(entry => {
        return {
          showGrades: entry.showGrades,
          showMarks: entry.showMarks,
          marksNormalisation: entry.marks,
          header: entry.header,
          reportCardDesignId: entry.id,
          scholasticOrder: entry.scholasticOrder,
        };
      }),
      nonScholasticCourses: this.object.nonScholastic.courses.filter(course => course.selected).map(course => {
        return {
          id: course.id
        };
      }),
      nonScholasticRcds: this.object.nonScholastic.exams.filter(entry => entry.selected).map(entry => {
        return {
          id: entry.rcdId,
        };
      }),
      nonScholasticHeaderMap: this.nonScholasticHeaderMap,
      showAttributes: this.object.showAttributes,
      showRemarks: this.object.showRemarks,
      showOverallMarks: this.object.showOverallMarks,
      showOverallGrade: this.object.showOverallGrade,
      showAttendance: this.object.showAttendance
    };
  }

  get allManualAndMainEntries() {
    let entries = [];
    let i = 1;
    this.object.scholastic.exams.forEach(exam => {
      exam.entries.forEach(entry => {
        entry.header = exam.title;
        entry.scholasticOrder = i++;
      });
      entries = entries.concat(exam.entries);
    });
    return entries;
  }

  get nonScholasticHeaderMap() {
    const entries = this.object.nonScholastic.exams.filter(entry => entry.selected);
    const result = {};
    entries.forEach(entry => result[entry.rcdId] = entry.title);
    return result;
  }

  getMainAndManualEntriesFromRcd(examId) {
    return this.examRcdListMap[examId].filter(rcd => (rcd.fieldType === 'MAIN' && rcd.selected) || rcd.fieldType === 'MANUAL_ENTRY');
  }

  getRcdIdForNonScholastic(examId) {
    const entry = this.examRcdListMap[examId].find(rcd => rcd.fieldType === 'NON_SCHOLASTIC' && rcd.selected);
    return entry ? entry.id : undefined;
  }

  setupObject() {
    // @ts-ignore
    this.setupObjectCommon();
    if (this.reportCard && this.reportCard[0]) {
      // report card already exists
      this.reportCard = this.reportCard[0];
      const selectedScholasticCoursesIds = this.reportCard.scholasticCourses.map(course => course.id);
      const selectedNonScholasticCoursesIds = this.reportCard.nonScholasticCourses.map(course => course.id);

      this.object.scholastic.courses.forEach(course => {
        if (selectedScholasticCoursesIds.indexOf(course.id) > -1) {
          course['selected'] = true;
        }
      });

      if (this.object.nonScholastic.courses) {
        this.object.nonScholastic.courses.forEach(course => {
          if (selectedNonScholasticCoursesIds.indexOf(course.id) > -1) {
            course['selected'] = true;
          }
        });
      } else {
        this.object.nonScholastic.selected = false;
      }

      if (this.reportCard.scholasticDetails) {
        this.reportCard.scholasticDetails.forEach(detail => {
          this.object.scholastic.exams.forEach(exam => {
            const entry = exam.entries.find(e => detail.reportCardDesignId === e.id);

            if (entry) {
              entry['selected'] = true;
              entry['showGrades'] = detail.showGrades;
              entry['showMarks'] = detail.showMarks;
              entry['marks'] = detail.marksNormalisation;
            }

            exam['title'] = detail.header;
            // entry['scholasticOrder'] = detail.scholasticOrder;
          });
        });
      }

      if (this.reportCard.nonScholasticRcds) {
        this.reportCard.nonScholasticRcds.forEach(detail => {
          const entry = this.object.nonScholastic.exams.find(e => detail.id === e.rcdId);
          entry['selected'] = true;
          entry['title'] = this.reportCard.nonScholasticHeaderMap[entry.rcdId];
        });
      }

      this.object.showRemarks = this.reportCard.showRemarks;
      this.object.showAttributes = this.reportCard.showAttributes;
      this.object.showOverallMarks = this.reportCard.showOverallMarks;
      this.object.showOverallGrade = this.reportCard.showOverallGrade;
      this.object.showAttendance = this.reportCard.showAttendance;
    }
  }

  setupObjectCommon() {
    this.object = {};

    this.object = {
      scholastic: this.scholasticSection,
      nonScholastic: this.nonScholasticSection,
      showRemarks: false,
      showAttributes: false,
      showOverallMarks: false,
      showOverallGrade: false,
      showAttendance: false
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
          total: {}
        };
      }),
    };

    scholastic.exams = scholastic.exams.filter(exam => exam.entries && exam.entries.length > 0);
    return scholastic;
  }

  get nonScholasticSection() {
    const nonScholastic = {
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
    return nonScholastic;
  }

  get nonScholasticCoursesPresent() {
    return this.object.nonScholastic.courses && this.object.nonScholastic.courses.length > 0;
  }

}
