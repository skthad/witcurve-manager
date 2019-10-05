import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ReportCardService} from '../../../../_service/report-card.service';
import {DomSanitizer} from '@angular/platform-browser';

@Component({
  selector: 'app-report-card-preview',
  templateUrl: './report-card-preview.component.html',
})
export class ReportCardPreviewComponent implements OnInit {

  src;

  requestObject = {
    'studentName': 'Chota Bheem',
    'standard': 'VI-A',
    'admissionId': 'AD00123',
    'logoLink': 'http://libr.witcurve-app.com/assets/images/top-logo/1000-logo.png',
    'showHeader': true,
    'schoolPrimaryColor': '#9b3233',
    'attendance': '25/30',
    'definingGrade': {
      'O': '91-100',
      'A': '81-90',
      'B': '71-80',
      'C': '61-70',
      'D': '51-60',
      'E': '37-50',
      'F': '0-36'
    },
    'colorForGrades': {
      'A': 'White',
      'B': 'White',
      'C': 'white',
      'D': 'white',
      'E': 'white',
      'F': 'white',
      'O': 'white'
    },
    'note': {
      'NB': 'Note Book',
      'SE': 'Subject Enrichment',
      'PT': 'Periodic Test',
      'T1': 'Term 1',
      'T2': 'Term 2'
    },
    'title': 'Report Card for Academic Session',
    'scholastic': {
      'subjectsArray': [
        'II Language(H)',
        'III Language(T)',
        'Maths',
        'Science',
        'Social Science',
        'English'
      ],
      'scholasticDetails': {
        'examDetails': [
          {
            'examName': 'Term-1',
            'marksAndGradesDetails': [
              {
                'name': 'Note Book-1',
                'shortForm': 'N.B-1',
                'marks': {
                  'II Language(H)': 1,
                  'III Language(T)': 40,
                  'English': 40,
                  'Science': 50,
                  'Maths': 10,
                  'Social Science': 3
                },
                'grade': {
                  'II Language(H)': 'A',
                  'III Language(T)': 'B',
                  'English': 'O',
                  'Science': 'E',
                  'Maths': 'C',
                  'Social Science': 'D'
                },
                'showGrade': true,
                'showMarks': true
              },
              {
                'name': 'Subject Enrichment',
                'shortForm': 'S.E',
                'marks': {
                  'II Language(H)': 1,
                  'III Language(T)': 40,
                  'English': 40,
                  'Science': 50,
                  'Maths': 10,
                  'Social Science': 3
                },
                'grade': {
                  'II Language(H)': 'A',
                  'III Language(T)': 'B',
                  'English': 'O',
                  'Science': 'E',
                  'Maths': 'C',
                  'Social Science': 'D'
                },
                'showGrade': true,
                'showMarks': true
              },
              {
                'name': 'Exam',
                'shortForm': 'Exam',
                'marks': {
                  'II Language(H)': 1,
                  'III Language(T)': 40,
                  'English': 40,
                  'Science': 50,
                  'Maths': 10,
                  'Social Science': 3
                },
                'grade': {
                  'II Language(H)': 'A',
                  'III Language(T)': 'B',
                  'English': 'O',
                  'Science': 'E',
                  'Maths': 'C',
                  'Social Science': 'D'
                },
                'showGrade': false,
                'showMarks': true
              },
              {
                'name': 'Total',
                'shortForm': 'Total',
                'marks': {
                  'II Language(H)': 1,
                  'III Language(T)': 40,
                  'English': 40,
                  'Science': 50,
                  'Maths': 10,
                  'Social Science': 3
                },
                'grade': {
                  'II Language(H)': 'A',
                  'III Language(T)': 'B',
                  'English': 'O',
                  'Science': 'E',
                  'Maths': 'C',
                  'Social Science': 'D'
                },
                'showGrade': true,
                'showMarks': true
              }

            ]
          }
        ],
        'overall': {
          'marks': {
            'II Language(H)': 1,
            'III Language(T)': 40,
            'English': 40,
            'Science': 50,
            'Maths': 10,
            'Social Science': 3
          },
          'grade': {
            'II Language(H)': 'A',
            'III Language(T)': 'B',
            'English': 'O',
            'Science': 'E',
            'Maths': 'C',
            'Social Science': 'D'
          },
          'showGrade': true,
          'showMarks': true,
          'overAllGrade': 'A',
          'overAllMarks': '90'
        }
      }
    },
    'nonScholastic': {
      'titleName': 'Subjects',
      'subjectsArray': [
        'Arts',
        'Dance',
        'Sports',
        'Communication'
      ],
      'nonScholasticDetails': [
        {
          'columnName': 'Term-1',
          'values': {
            'Arts': 'A',
            'Dance': 'O',
            'Sports': 'C',
            'Communication': 'D'
          }
        }
      ]
    },
    'attributes': [
    ],
    'remarks': 'Regular Study hours will help in improving your grades in all subjects'
  };

  constructor(private dialogRef: MatDialogRef<ReportCardPreviewComponent>,
              @Inject(MAT_DIALOG_DATA) public data: any,
              private reportCardService: ReportCardService,
              private sanitizer: DomSanitizer) {
  }

  ngOnInit() {
    this.reportCardService.reportCardPreview(this.requestObject).subscribe(res => {
      this.src = window.URL.createObjectURL(res);
    });
  }

}
