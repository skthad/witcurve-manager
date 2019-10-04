import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthenticationService} from '../../../_service/auth.service';
import {ExamService} from '../../../_service/exam.service';
import {ReportCardService} from '../../../_service/report-card.service';
import {ToastrService} from 'ngx-toastr';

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

  onGradeChange() {
    this.reportCardService.getReportCardByExamAndGrade(this.exam.id, this.grade).subscribe(res => {
      // this.reportCard = res;
    });
  }

  get isValid() {
    return false;
  }

  createUpdateReportCard() {
    if (this.isValid) {
      this.reportCardService.createOrUpdateReportCard(this.reportCard).subscribe(res => {
        // this.reportCard = res;
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      });
    }
  }

}
