import {Component, Inject, OnDestroy, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ReportCardService} from '../../../../_service/report-card.service';
import {environment} from '../../../../../environments/environment';
import {forkJoin} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {DomSanitizer} from '@angular/platform-browser';

@Component({
  selector: 'app-report-card-preview',
  templateUrl: './report-card-preview.component.html',
  styleUrls: ['./report-card-preview.component.scss']
})
export class ReportCardPreviewComponent implements OnInit, OnDestroy {

  src;
  schoolInfoId;
  maxGrade;
  subscriptionList = [];

  htmlPreview = true;

  studentDetailsDummyValue = {
    studentName: 'Arthur Jr. Shelby',
    standard: 'X',
    admissionId: '109',
    attendance: '35/25',
    dateOfBirth: '06/06/1996',
    rollNo: '13XE10058',
    motherName: 'Polly Shelby',
    fatherName: 'Arthur Sr. Shelby',
    place: 'Birmingham',
    date: '04/11/2019'
  };

  requestObject = {
    'studentName': 'Chota Bheem',
    'standard': undefined,
    'admissionId': 'AD00123',
    'logoLink': undefined,
    'showHeader': true,
    'schoolPrimaryColor': null,
    'attendance': '25/30',
    'definingGrade': {},
    'colorForGrades': {},
    'note': null,
    'pageTop': null,
    'pageBottom': null,
    'pageLeft': null,
    'pageRight': null,
    'tableGap': null,
    'fontSize': null,
    'studentDetails': [],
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
              private toastr: ToastrService,
              private sanitizer: DomSanitizer) {
  }

  ngOnInit() {
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    this.buildRequestAndGetPDF();
  }

  setMisc(schoolPrimaryColorConfig) {
    const object = this.data.object;

    this.requestObject.standard = this.data.grade + '-A';
    const instiInfo = environment.urlInstiMap.find(insti => parseInt(this.schoolInfoId, 10) === insti.id);
    this.requestObject.logoLink = `http://${instiInfo.url}-app.com/assets/images/header-logo/${instiInfo.id}-header-logo.png`;

    this.requestObject.title = object.title;

    if (object.showRemarks) {
      this.requestObject.remarks = 'Regular Study hours will help in improving your grades in all subjects';
    }

    if (!object.showAttendance) {
      this.requestObject.attendance = null;
    }

    if (object.note.selected) {
      this.requestObject.note = object.note.note;
    }

    if (object.studentDetails) {
      object.studentDetails.filter(sd => sd.selected).forEach(sd => {
        const d = {};
        d[sd.fieldName] = this.studentDetailsDummyValue[sd.fieldName];
        this.requestObject.studentDetails.push(d);
      });
    }

    this.requestObject.pageTop = object.pageTop;
    this.requestObject.pageBottom = object.pageBottom;
    this.requestObject.pageLeft = object.pageLeft;
    this.requestObject.pageRight = object.pageRight;
    this.requestObject.tableGap = object.tableGap;
    this.requestObject.fontSize = object.fontSize;

    this.requestObject.schoolPrimaryColor = schoolPrimaryColorConfig ? schoolPrimaryColorConfig.fieldValue : '#ffffff';
  }

  setGradeInfo(definingGrade, colorForGrades) {
    const object = this.data.object;
    if (object.scholastic.selected || object.nonScholastic.selected) {
      this.requestObject.definingGrade = definingGrade;
      this.requestObject.colorForGrades = colorForGrades;

      this.maxGrade = Object.keys(this.requestObject.definingGrade)[0];
    } else {
      this.requestObject.definingGrade = undefined;
      this.requestObject.colorForGrades = undefined;
    }
  }

  setScholasticInfo() {
    const object = this.data.object;

    if (object.scholastic.selected) {
      this.requestObject.scholastic.subjectsArray = object.scholastic
        .courses.filter(course => course.selected).map(course => course.displayName);
      const marks = {}, grades = {};
      this.requestObject.scholastic.subjectsArray.forEach(s => {
        marks[s] = undefined;
        grades[s] = this.maxGrade;
      });

      this.requestObject.scholastic.scholasticDetails.examDetails = object.scholastic.exams.map(e => {
        return {
          examName: e.title,
          marksAndGradesDetails: e.entries.filter(entry => entry.selected).map(entry => {
            Object.keys(marks).forEach(s => marks[s] = entry.marks);
            const marksToAssign = Object.assign({}, marks);
            return {
              name: entry.name,
              shortForm: entry.shortForm,
              marks: marksToAssign,
              grade: grades,
              showGrade: entry.showGrades,
              showMarks: entry.showMarks,
            };
          })
        };
      });
      this.requestObject.scholastic.scholasticDetails.examDetails = this.requestObject.scholastic.scholasticDetails.examDetails
        .filter(eD => eD.marksAndGradesDetails && eD.marksAndGradesDetails.length > 0);

      if (object.showOverallGrade || object.showOverallMarks) {
        this.requestObject.scholastic.scholasticDetails.overall = {
          marks: marks,
          grade: grades,
          showGrade: object.showOverallGrade,
          showMarks: object.showOverallMarks,
          overAllGrade: this.maxGrade,
          overAllMarks: object.scholastic.total
        };
      } else {
        this.requestObject.scholastic.scholasticDetails.overall = null;
      }
    } else {
      this.requestObject.scholastic = undefined;
    }
  }

  setNonScholasticInfo() {
    const object = this.data.object;

    if (object.nonScholastic.selected) {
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
    } else {
      this.requestObject.nonScholastic = undefined;
    }
  }

  setAttributesInfo() {
    if (this.data.object.showAttributes) {
      const attributes = this.data.attributes;
      const attributesVMList = [];

      attributes.attributeTitles.forEach(title => {
        let attributesForTitle = this.groupBy(attributes.attributeDTOs
          .filter(attribute => attribute.title === title), 'columnOrder');
        attributesForTitle = attributesForTitle[Object.keys(attributesForTitle)[0]];

        const attributeDetailsValues = {};
        attributesForTitle.forEach(att => attributeDetailsValues[att.field] = '✔');

        const attributesVM = {
          titleName: title,
          fieldArray: attributesForTitle.map(att => att.field),
          boldColumnsArray: attributesForTitle.filter(att => att.highlight).map(att => att.field),
          attributeDetails: Object.keys(attributes.attributeTitleColumnMap[title]).map(column => {
            return {
              columnName: attributes.attributeTitleColumnMap[title][column],
              values: attributeDetailsValues,
            };
          }),
        };
        attributesVMList.push(attributesVM);
      });

      this.requestObject.attributes = attributesVMList;
    } else {
      this.requestObject.attributes = undefined;
    }
  }

  buildRequestAndGetPDF() {
    this.subscriptionList.push(
      forkJoin(
        this.reportCardService.getReportCardGradingScale(this.data.examId),
        this.reportCardService.getReportCardGradingScaleColor(this.data.examId),
        this.reportCardService.getSchoolPrimaryColor(this.schoolInfoId),
      ).subscribe(([r1, r2, r3]) => {
        this.setGradeInfo(r1, r2);
        this.setMisc(r3[0]);
        this.setScholasticInfo();
        this.setNonScholasticInfo();
        this.setAttributesInfo();

        if (this.htmlPreview) {
          this.getHTML();
        } else {
          this.getPDF();
        }
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  getPDF() {
    this.subscriptionList.push(
      this.reportCardService.reportCardPDFPreview(this.requestObject).subscribe(res => {
        this.src = window.URL.createObjectURL(res);
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  getHTML() {
    this.subscriptionList.push(
      this.reportCardService.reportCardHTMLPreview(this.requestObject).subscribe(res => {
        this.src = this.sanitizer.bypassSecurityTrustResourceUrl(window.URL.createObjectURL(res));
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  groupBy(array, property) {
    return array.reduce(function (rv, x) {
      (rv[x[property]] = rv[x[property]] || []).push(x);
      return rv;
    }, {});
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach(s => s.unsubscribe());
    this.subscriptionList = [];
  }
}
