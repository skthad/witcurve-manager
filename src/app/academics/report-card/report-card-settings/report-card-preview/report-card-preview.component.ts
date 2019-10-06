import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ReportCardService} from '../../../../_service/report-card.service';
import {environment} from '../../../../../environments/environment';
import {SettingsService} from '../../../../_service/settings.service';
import {forkJoin} from 'rxjs';

@Component({
  selector: 'app-report-card-preview',
  templateUrl: './report-card-preview.component.html',
})
export class ReportCardPreviewComponent implements OnInit {

  src;

  schoolInfoId;

  maxMarks;
  maxGrade;

  requestObject = {
    'studentName': 'Chota Bheem',
    'standard': undefined,
    'admissionId': 'AD00123',
    'logoLink': undefined,
    'showHeader': true,
    'schoolPrimaryColor': '#9b3233',
    'attendance': '25/30',
    'definingGrade': {},
    'colorForGrades': {},
    'note': {},
    'title': undefined,
    'scholastic': {
      'subjectsArray': [],
      'scholasticDetails': {
        'examDetails': [
          {
            'examName': undefined,
            'marksAndGradesDetails': []
          }
        ],
        'overall': {
          'marks': {},
          'grade': {},
          'showGrade': undefined,
          'showMarks': undefined,
          'overAllGrade': undefined,
          'overAllMarks': undefined
        }
      }
    },
    'nonScholastic': {
      'titleName': undefined,
      'subjectsArray': [],
      'nonScholasticDetails': []
    },
    'attributes': [],
    'remarks': undefined
  };

  constructor(private dialogRef: MatDialogRef<ReportCardPreviewComponent>,
              @Inject(MAT_DIALOG_DATA) public data: any,
              private reportCardService: ReportCardService,
              private settingsService: SettingsService) {
  }

  ngOnInit() {
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    this.buildRequestAndGetPDF();
  }

  setBasicInfo() {
    this.requestObject.standard = this.data.grade + '-A';
    const instiInfo = environment.urlInstiMap.find(insti => parseInt(this.schoolInfoId, 10) === insti.id);
    this.requestObject.logoLink = `http://${instiInfo.url}-app.com/assets/images/top-logo/${instiInfo.id}-logo.png`;
  }

  setGradeInfo(gradingScale, gradingScaleColor) {
    const definingGrade: any = {};
    for (let i = 0; i < gradingScale.length; i++) {
      const isFirst = (i === 0);

      if (isFirst) {
        this.maxGrade = gradingScale[0].displayFieldName;
        this.maxMarks = parseInt(gradingScale[0].fieldValue, 10);
      }

      const isLast = (i === (gradingScale.length - 1));
      definingGrade[gradingScale[i].displayFieldName] = `${isLast ? 0 : gradingScale[i + 1].fieldValue}~${gradingScale[i].fieldValue}`;
    }
    this.requestObject.definingGrade = definingGrade;

    const colorForGrades: any = {};
    gradingScaleColor.forEach(e => colorForGrades[e.displayFieldName] = e.fieldValue);
    this.requestObject.colorForGrades = colorForGrades;
  }

  setScholasticInfo() {
    const object = this.data.object;
    this.requestObject.title = object.title;

    this.requestObject.scholastic.subjectsArray = object.scholastic
      .courses.filter(course => course.selected).map(course => course.displayName);
    const marks = {}, grades = {};
    this.requestObject.scholastic.subjectsArray.forEach(s => {
      marks[s] = this.maxMarks;
      grades[s] = this.maxGrade;
    });

    const note: any = {};
    object.scholastic.exams.forEach(exam => {
      exam.entries.forEach((entry => {
        if (entry.selected) {
          note[entry.shortForm] = entry.name;
        }
      }));
    });
    this.requestObject.note = note;

    this.requestObject.scholastic.scholasticDetails.examDetails = object.scholastic.exams.map(e => {
      return {
        examName: e.title,
        marksAndGradesDetails: e.entries.filter(entry => entry.selected).map(entry => {
          return {
            name: entry.name,
            shortForm: entry.shortForm,
            marks: marks,
            grade: grades,
            showGrade: entry.showGrades,
            showMarks: entry.showMarks,
          };
        })
      };
    });

    this.requestObject.scholastic.scholasticDetails.overall = {
      // @ts-ignore
      marks: marks,
      // @ts-ignore
      grade: grades,
      showGrade: object.showOverallGrade,
      showMarks: object.showOverallMarks,
      overAllGrade: this.maxGrade,
      overAllMarks: this.maxMarks,
    };
  }

  setNonScholasticInfo() {
    const object = this.data.object;

    this.requestObject.nonScholastic.titleName = 'Subjects'; // todo: confirm
    this.requestObject.nonScholastic.subjectsArray = object.nonScholastic
      .courses.filter(course => course.selected).map(course => course.displayName);

    const values = {};
    this.requestObject.nonScholastic.subjectsArray.forEach(s => values[s] = this.maxGrade);
    this.requestObject.nonScholastic.nonScholasticDetails = object.nonScholastic.exams.filter(e => e.selected).map(e => {
      return {
        columnName: e.title,
        values: values,
      };
    });


    if (object.showRemarks) {
      this.requestObject.remarks = 'Regular Study hours will help in improving your grades in all subjects';
    }
  }

  buildRequestAndGetPDF() {
    forkJoin(
      this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolInfoId, 'GRADING_SCALE'),
      this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolInfoId, 'GRADING_SCALE_COLOR')
    ).subscribe(([r2, r3]) => {
      this.setBasicInfo();
      this.setGradeInfo(r2, r3);
      this.setScholasticInfo();
      this.setNonScholasticInfo();

      this.getPDF();
    });
  }

  getPDF() {
    this.reportCardService.reportCardPreview(this.requestObject).subscribe(res => {
      this.src = window.URL.createObjectURL(res);
    });
  }

}
