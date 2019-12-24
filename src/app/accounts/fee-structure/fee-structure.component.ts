import {Component, Input, OnInit} from '@angular/core';
import * as moment from 'moment';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import {FeeTypeDialogComponent} from './Fee-Type-Dialog/Fee-TypeDialog.component';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';



@Component({
  selector: 'app-structure',
  templateUrl: './fee-structure.component.html',
  styleUrls: ['./fee-structure.component.scss']
})

export class StructureComponent implements OnInit {
  academicYearBySchoolInfo = [
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-18T10:11:27Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-18T10:11:27Z',
      'id': 1005,
      'startDate': '2018-03-02',
      'schoolInfo': {
        'createdDate': '2019-12-18T10:11:33.560Z',
        'lastModifiedDate': '2019-12-18T10:11:33.560Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-18T10:11:33.560Z',
          'lastModifiedDate': '2019-12-18T10:11:33.560Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'active': true
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-03-24T15:18:24Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-03-24T15:18:24Z',
      'id': 1000,
      'startDate': '2019-03-01',
      'schoolInfo': {
        'createdDate': '2019-12-18T10:11:33.560Z',
        'lastModifiedDate': '2019-12-18T10:11:33.560Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-18T10:11:33.560Z',
          'lastModifiedDate': '2019-12-18T10:11:33.560Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'active': false
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-03-24T15:26:08Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-03-24T15:26:08Z',
      'id': 1002,
      'startDate': '2020-03-15',
      'schoolInfo': {
        'createdDate': '2019-12-18T10:11:33.560Z',
        'lastModifiedDate': '2019-12-18T10:11:33.560Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-18T10:11:33.560Z',
          'lastModifiedDate': '2019-12-18T10:11:33.560Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'active': false
    }
  ];
  classes = [
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-06-02T19:24:41Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-06-02T19:24:41Z',
      'id': 1039,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'NURSERY',
      'section': 'A',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-12-04T11:39:14Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-04T11:39:14Z',
      'id': 1062,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'LKG',
      'section': 'A',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-03-24T19:24:11Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-03-24T19:24:11Z',
      'id': 1001,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'LKG',
      'section': 'B',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-04-09T16:33:59Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-02T18:16:55Z',
      'id': 1010,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'UKG',
      'section': 'B',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-04-22T15:09:44Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-04-22T15:09:44Z',
      'id': 1012,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'I',
      'section': 'A',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-04-07T07:28:15Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-04-07T07:28:15Z',
      'id': 1008,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'II',
      'section': 'A',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-03-24T19:25:00Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-03-28T19:18:57Z',
      'id': 1005,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'III',
      'section': 'A',
      'classTeacherId': 1011,
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-05-01T08:50:07Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-05-01T08:50:07Z',
      'id': 1017,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'IV',
      'section': 'A',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-05-06T13:06:44Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-05-20T09:05:36Z',
      'id': 1018,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'V',
      'section': 'A',
      'classTeacherId': 1005,
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-05-06T13:06:56Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-05-06T13:06:56Z',
      'id': 1019,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'V',
      'section': 'B',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-05-18T09:15:36Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-05-18T10:22:52Z',
      'id': 1022,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'V',
      'section': 'C',
      'classTeacherId': 1040,
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-05-12T15:44:40Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-07-02T13:14:10Z',
      'id': 1020,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'VI',
      'section': 'A',
      'classTeacherId': 1012,
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-05-20T16:09:56Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-05-20T16:09:56Z',
      'id': 1024,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'VII',
      'section': 'A',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-03-24T19:24:49Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-03-24T19:24:49Z',
      'id': 1004,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'VIII',
      'section': 'A',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-05-19T13:40:37Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-10T10:00:03Z',
      'id': 1023,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'IX',
      'section': 'A',
      'classTeacherId': 1043,
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-03-24T19:24:22Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-13T08:48:08Z',
      'id': 1002,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'X',
      'section': 'A',
      'classTeacherId': 1015,
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-03-28T17:16:52Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-04-22T17:45:40Z',
      'id': 1006,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'X',
      'section': 'B',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-09-15T16:24:31Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-09-15T16:24:31Z',
      'id': 1059,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'XI',
      'section': 'A',
      'active': true
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-09-15T16:24:39Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-09-15T16:24:39Z',
      'id': 1060,
      'schoolInfo': {
        'createdDate': '2019-12-20T09:43:33.823Z',
        'lastModifiedDate': '2019-12-20T09:43:33.823Z',
        'id': 1000,
        'school': {
          'createdDate': '2019-12-20T09:43:33.823Z',
          'lastModifiedDate': '2019-12-20T09:43:33.823Z',
          'id': 1000,
          'primaryBranch': false
        },
        'primaryBoard': false
      },
      'grade': 'XI',
      'section': 'B',
      'active': true
    }
  ];

  allFeeTypes = [
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-11-16T15:04:04Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-11-16T17:00:51Z',
      'id': 9,
      'schoolInfoId': 1000,
      'name': 'Admission',
      'type': 'FEE_TYPE'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-11-24T16:35:36Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-11-24T16:35:36Z',
      'id': 10,
      'schoolInfoId': 1000,
      'name': 'test',
      'type': 'FEE_TYPE'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-11-25T13:29:19Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-11-25T13:29:19Z',
      'id': 11,
      'schoolInfoId': 1000,
      'name': 'qtest',
      'type': 'FEE_TYPE'
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-16T15:36:49Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-16T15:37:14Z',
      'id': 20,
      'schoolInfoId': 1000,
      'name': 'Fee Type 2',
      'type': 'FEE_TYPE'
    }
  ];

  allDescriptionTypes = [
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-11-16T14:40:57Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-11-16T14:40:57Z',
      'id': 5,
      'schoolInfoId': 1000,
      'name': 'fee',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-11-16T14:44:39Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-11-16T16:53:32Z',
      'id': 8,
      'schoolInfoId': 1000,
      'name': 'installment ',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-16T15:35:49Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-16T15:35:49Z',
      'id': 18,
      'schoolInfoId': 1000,
      'name': 'fee',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-16T15:35:49Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-16T15:35:49Z',
      'id': 19,
      'schoolInfoId': 1000,
      'name': 'fee1',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-16T15:38:22Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-16T15:38:46Z',
      'id': 21,
      'schoolInfoId': 1000,
      'name': 'Fee Desc 3',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-12-17T10:25:31Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-17T10:25:31Z',
      'id': 22,
      'schoolInfoId': 1000,
      'name': 'transport 1',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-12-17T10:25:43Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-17T10:25:43Z',
      'id': 23,
      'schoolInfoId': 1000,
      'name': 'transport',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-12-17T10:25:50Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-17T10:25:50Z',
      'id': 24,
      'schoolInfoId': 1000,
      'name': 'transport 2',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-12-17T10:25:54Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-17T10:25:54Z',
      'id': 25,
      'schoolInfoId': 1000,
      'name': 'transport 3',
      'type': 'FEE_DESCRIPTION'
    }
  ];

  @Input() userContext;
  @Input() schoolInfoId;
  years = [];
  selectedYearId;
  showGrade = false;
  grades = [];
  allGrades = [];
  selectedGradeId;
  displayButton = false;
  selectedFeeTypeIdInDialog;
  selectedFeeTypeNameInDialog;
  showFeeContainer = false;
  disableAddType = false;
  feeDescriptions = [];
  rowCount = 0;
  descRows = [];

  constructor(public dialog: MatDialog,
              private authenticationService: AuthenticationService,
              private router: Router) {
  }


  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
    }
    this.getYears();
    this.getGrades();
    this.getFeeDescriptionNameAndId();
  }

  getFeeDescriptionNameAndId() {
    for (let i = 0 ; i < this.allDescriptionTypes.length; i++) {
      this.feeDescriptions[i] = {
        'name': this.allDescriptionTypes[i].name,
        'id': this.allDescriptionTypes[i].id,
      };
    }
  }

  addDescRow() {
    this.rowCount++;
    this.descRows.length = this.rowCount;
  }

  getYears() {
    for (let i = 0; i < this.academicYearBySchoolInfo.length; i++) {
      this.years[i] = {
        'currentYear': Number(moment(new Date(this.academicYearBySchoolInfo[i].startDate)).format('YYYY')),
        'followingYear': Number(moment(new Date(this.academicYearBySchoolInfo[i].startDate)).format('YYYY')) + 1,
        'id': this.academicYearBySchoolInfo[i].id,
      };
      // to remove up coming years
      if (this.years[i].currentYear > (new Date()).getFullYear()) {
        this.years.pop();
      }
    }
  }

  getGrades() {
    for (let i = 0 ; i < this.classes.length ; i++) {
      this.allGrades[i] = this.classes[i].grade;
    }
    for (let j = 0 ; j < this.allGrades.length ; j++ ) {
      if (this.grades.indexOf(this.allGrades[j]) === -1) {
        this.grades.push(this.allGrades[j]);
      }
    }
  }


  selectedYearChanged(ev) {
    this.selectedYearId = ev;
    this.displayGradeSelection();
  }

  displayGradeSelection() {
    if (this.selectedYearId) {
      this.showGrade = true;
    }
  }

  selectedClassChanged(ev) {
    this.selectedGradeId = ev;
    this.displayAddButton();
  }

  displayAddButton() {
    if (this.selectedGradeId && this.selectedYearId) {
      this.displayButton = true;
    }
  }

  selectInstallmentFromSessionAndClass() {
    const dialogRef = this.dialog.open(FeeTypeDialogComponent, {
      data: {
        allFeeTypes : this.allFeeTypes,
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      this.selectedFeeTypeIdInDialog = result;
      this.getSelectedFeeTypeName();
      this.showFeeContainer = true;
      this.disableAddType = true;
    });
  }

  getSelectedFeeTypeName() {
    for ( let i = 0; i < this.allFeeTypes.length; i++) {
     if (this.selectedFeeTypeIdInDialog === this.allFeeTypes[i].id) {
       this.selectedFeeTypeNameInDialog = this.allFeeTypes[i].name;
     }
    }
  }

  getFeeTypeFromDescription(ev) {
    this.selectedFeeTypeIdInDialog = ev;
    for ( let i = 0; i < this.allFeeTypes.length; i++) {
      if (this.selectedFeeTypeIdInDialog === this.allFeeTypes[i].id) {
        this.selectedFeeTypeNameInDialog = this.allFeeTypes[i].name;
      }
    }
  }

}
