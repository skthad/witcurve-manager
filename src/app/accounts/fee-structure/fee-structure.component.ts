import {Component, Input, OnInit} from '@angular/core';
import * as moment from 'moment';
import { MatDialog } from '@angular/material/dialog';
import {FeeTypeDialogComponent} from './Fee-Type-Dialog/Fee-TypeDialog.component';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-structure',
  templateUrl: './fee-structure.component.html',
  styleUrls: ['./fee-structure.component.scss']
})

export class FeeStructureComponent implements OnInit {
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
      'name': 'Installment-1',
      'type': 'FEE_TYPE'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-11-24T16:35:36Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-11-24T16:35:36Z',
      'id': 10,
      'schoolInfoId': 1000,
      'name': 'Installment-2',
      'type': 'FEE_TYPE'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-11-25T13:29:19Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-11-25T13:29:19Z',
      'id': 11,
      'schoolInfoId': 1000,
      'name': 'Installment-3',
      'type': 'FEE_TYPE'
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-16T15:36:49Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-16T15:37:14Z',
      'id': 20,
      'schoolInfoId': 1000,
      'name': 'Installment-4',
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
      'name': 'Description-1',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-11-16T14:44:39Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-11-16T16:53:32Z',
      'id': 8,
      'schoolInfoId': 1000,
      'name': 'Description-2',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-16T15:35:49Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-16T15:35:49Z',
      'id': 18,
      'schoolInfoId': 1000,
      'name': 'Description-3',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-16T15:35:49Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-16T15:35:49Z',
      'id': 19,
      'schoolInfoId': 1000,
      'name': 'Description-4',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-16T15:38:22Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-16T15:38:46Z',
      'id': 21,
      'schoolInfoId': 1000,
      'name': 'Description-5',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-12-17T10:25:31Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-17T10:25:31Z',
      'id': 22,
      'schoolInfoId': 1000,
      'name': 'Description-6',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-12-17T10:25:43Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-17T10:25:43Z',
      'id': 23,
      'schoolInfoId': 1000,
      'name': 'Description-7',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-12-17T10:25:50Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-17T10:25:50Z',
      'id': 24,
      'schoolInfoId': 1000,
      'name': 'Description-8',
      'type': 'FEE_DESCRIPTION'
    },
    {
      'createdBy': '1000-cbse-admin',
      'createdDate': '2019-12-17T10:25:54Z',
      'lastModifiedBy': '1000-cbse-admin',
      'lastModifiedDate': '2019-12-17T10:25:54Z',
      'id': 25,
      'schoolInfoId': 1000,
      'name': 'Description-9',
      'type': 'FEE_DESCRIPTION'
    }
  ];

  completeObject: any = [
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-19T09:28:44Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-19T09:28:44Z',
      'id': 1,
      'sessionId': 1000,
      'feeTypeId': 9,
      'feeTypeName': 'Installment-1',
      'grade': 'IX',
      'sessionFeeDescriptions': [
        {
          'createdBy': 'wcadmin',
          'createdDate': '2019-12-19T09:28:44Z',
          'lastModifiedBy': 'wcadmin',
          'lastModifiedDate': '2019-12-19T09:28:44Z',
          'id': 1,
          'feeDescriptionId': 5,
          'feeDescriptionName': 'Description-1',
          'amount': 1000.0,
          'required': true
        },
        {
          'createdBy': 'wcadmin',
          'createdDate': '2019-12-19T09:28:44Z',
          'lastModifiedBy': 'wcadmin',
          'lastModifiedDate': '2019-12-19T09:28:44Z',
          'id': 2,
          'feeDescriptionId': 8,
          'feeDescriptionName': 'Description-2',
          'amount': 2000.0,
          'required': false
        }
      ],
    },
    {
      'createdBy': 'wcadmin',
      'createdDate': '2019-12-19T09:28:44Z',
      'lastModifiedBy': 'wcadmin',
      'lastModifiedDate': '2019-12-19T09:28:44Z',
      'id': 1,
      'sessionId': 1000,
      'feeTypeId': 10,
      'feeTypeName': 'Installment-2',
      'grade': 'IX',
      'sessionFeeDescriptions': [
        {
          'createdBy': 'wcadmin',
          'createdDate': '2019-12-19T09:28:44Z',
          'lastModifiedBy': 'wcadmin',
          'lastModifiedDate': '2019-12-19T09:28:44Z',
          'id': 1,
          'feeDescriptionId': 18,
          'feeDescriptionName': 'Description-3',
          'amount': 10.0,
          'required': true
        },
        {
          'createdBy': 'wcadmin',
          'createdDate': '2019-12-19T09:28:44Z',
          'lastModifiedBy': 'wcadmin',
          'lastModifiedDate': '2019-12-19T09:28:44Z',
          'id': 2,
          'feeDescriptionId': 19,
          'amount': 20.0,
          'required': true
        }
      ],
      'amount': 30.0
    },
  ];

  @Input() userContext;
  @Input() schoolInfoId;
  years = []; // stores all the years stores current year, following year and id
  selectedYearId;
  showGrade = false;
  grades = []; // stores all grades with out duplicates
  allGrades = []; // stores all grades may contain duplicates
  selectedGradeId;
  displayAddType = false;
  showFeeContainer = false;
  disableAddType = false;
  showDescriptionBox = false;
  selectedFeeTypeInLC;
  existingFeeTypeDescRows = []; // to store table rows
  existingDescIds = [];
  selectedDescId;
  selectedDescName;
  amount;
  requied;
  currentFeeTypeId;
  currentFeeTypeName; // to display in LC after changing in RC
  activeBackGround = false;
  checked;
  count;
  isSaved = true;



  constructor(public dialog: MatDialog,
              private authenticationService: AuthenticationService,
              private router: Router,
              private toastr: ToastrService) {
  }


  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
    }
    this.getYears(); // initilize years array
    this.getGrades(); // intilize grades array
    // this.getFeeDescriptionNameAndId();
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

  selectedYearChanged(yearId) {
    this.selectedYearId = yearId;
    this.showGrade = true;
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

  selectedClassChanged(ev) {
    this.selectedGradeId = ev;
    this.displayAddType = true;
    this.showFeeContainer = true;
  }


  selectInstallmentFromSessionAndClass() {
    const dialogRef = this.dialog.open(FeeTypeDialogComponent, {
      data: {
        allFeeTypes : this.allFeeTypes,
        completeObject : this.completeObject,
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      this.completeObject.push({
        'feeTypeName': result.name,
        'feeTypeId': result.id,
        'sessionFeeDescriptions': []
      });
    });
  }

  onSelectingNewFeeTypeInLC(feeType) {
    this.currentFeeTypeId = feeType;
    this.showDescriptionBox = true;
    this.selectedFeeTypeInLC = feeType.feeTypeId;
    for (let i = 0; i < this.completeObject.length; i++) {
      if (this.selectedFeeTypeInLC === this.completeObject[i].feeTypeId) {
        this.existingFeeTypeDescRows = this.completeObject[i].sessionFeeDescriptions;
      }
    }
    this.getExistingDescIds();
  }

  getExistingDescIds() {
    for (let i = 0; i < this.existingFeeTypeDescRows.length; i++) {
      this.existingDescIds.push(this.existingFeeTypeDescRows[i].feeDescriptionId);
    }
  }

  addDescRow() {
    this.existingFeeTypeDescRows.push({
      'feeDescriptionId': this.selectedDescId,
      'amount': this.amount,
      'required': this.requied
    });
  }

  getSelectedDescId(ev) {
    this.selectedDescId = ev.id;
  }

  getAmount(ev) {
    this.amount = ev;
  }

  onChecked(ev) {
    this.requied = ev.checked;
  }

  getFeeTypeFromDescription(ev) {
    this.selectedFeeTypeInLC = ev;
    for (let i = 0; i < this.allFeeTypes.length; i++) {
      if (this.selectedFeeTypeInLC === this.allFeeTypes[i].id) {
        this.currentFeeTypeName = this.allFeeTypes[i].name;
      }
    }
    for (let i = 0; i < this.completeObject.length; i++) {
      if (this.currentFeeTypeId === this.completeObject[i]) {
        this.completeObject[i].feeTypeId = ev;
        this.completeObject[i].feeTypeName = this.currentFeeTypeName;
      }
    }
  }

  onSaving() {
    this.count = 0;
    for (let i = 0; i < this.completeObject.length; i++) {
      if (this.selectedFeeTypeInLC === this.completeObject[i].feeTypeId) {
        this.count++;
      }
    }
    if (this.count > 1) {
      this.toastr.error('There are duplicate fee types', 'Duplicates');
    } else {
      for (let i = 0; i < this.completeObject.length; i++) {
        if (this.selectedFeeTypeInLC === this.completeObject[i].feeTypeId) {
          this.completeObject[i].sessionFeeDescriptions = this.existingFeeTypeDescRows;
        }
      }
      this.toastr.success('Saved', 'Success');
      this.isSaved = !this.isSaved;
    }
  }

  onEdit() {
    this.isSaved = !this.isSaved;
  }














  // getFeeDescriptionNameAndId() {
  //   for (let i = 0 ; i < this.allDescriptionTypes.length; i++) {
  //     this.feeDescriptions[i] = {
  //       'name': this.allDescriptionTypes[i].name,
  //       'id': this.allDescriptionTypes[i].id,
  //     };
  //   }
  // }

  // addDescRow() {
  //   // this.rowCount++;
  //   // this.completeObject[0].sessionFeeDescriptions.length = this.rowCount;
  //   // this.sessionFeeDescriptions[this.rowCount - 1] = {
  //   //   'feeDescriptionId': null,
  //   //   'amount': null,
  //   //   'required': false,
  //   // };
  //   // this.completeObject[0].sessionFeeDescriptions.length = this.rowCount;
  //   this.completeObject[0].sessionFeeDescriptions.push({
  //     'feeDescriptionId' : null,
  //     'amount': null,
  //     'required': false,
  //   });
  // }

  // getSelectedDescId(ev , i) {
  //   this.completeObject[0].sessionFeeDescriptions[i].feeDescriptionId = Number(ev);
  // }
  //
  // getAmount(ev, i) {
  //   this.completeObject[0].sessionFeeDescriptions[i].amount = Number(ev.target.value);
  // }
  //
  // onChecked(ev , i) {
  //   if (ev.checked === true) {
  //     this.completeObject[0].sessionFeeDescriptions[i].required = true;
  //   // this.sessionFeeDescriptions[i].required = true;
  //   }
  //   if (ev.checked === false) {
  //     this.completeObject[0].sessionFeeDescriptions[i].required = false;
  //   // this.sessionFeeDescriptions[i].required = false;
  //   }
  // }
  //
  // onSaving() {
  //   this.completeObject[0].feeTypeId = Number(this.selectedFeeTypeIdInDialog);
  //   // this.feeTypeIdAndDesc[0] = {
  //   //   'feeTypeID': Number(this.selectedFeeTypeIdInDialog),
  //   //   'sessionFeeDescriptions': this.sessionFeeDescriptions
  //   // };
  //   this.editMode = true;
  //   this.disableAddType = false;
  // }
  //
  // changeToEditMode() {
  //   this.editMode = false;
  // }







  // displayGradeSelection() {
  //   if (this.selectedYearId) {
  //     this.showGrade = true;
  //   }
  // }

  // getFeeTypeNamesFromcompleteObject() {
  //   for (let i = 0; i < this.completeObject.length; i++) {
  //     for ( let j = 0; j < this.allFeeTypes.length; j++) {
  //       if (this.completeObject[i].feeTypeId === this.allFeeTypes[j].id) {
  //         this.feeTypeNamesInCompleteObject.push(this.allFeeTypes[j].name);
  //       }
  //     }
  //   }
  //   console.log(this.feeTypeNamesInCompleteObject);
  // }
  //


  // displayAddButton() {
  //   if (this.selectedGradeId && this.selectedYearId) {
  //     this.displayButton = true;
  //   }
  // }



  // onSelectingNewFeeTypeInLC(id, i) {
  //   this.selectedFeeTypeIdInDialog = id;
  //   this.selectedFeeTypeNameInDialog = this.feeTypesInLeftContainer[i].name;
  //   this.showDescriptionBox = true;
  // }

  // getSelectedFeeTypeName() {
  //   for ( let i = 0; i < this.allFeeTypes.length; i++) {
  //    if (this.selectedFeeTypeIdInDialog === this.allFeeTypes[i].id) {
  //      this.selectedFeeTypeNameInDialog = this.allFeeTypes[i].name;
  //    }
  //   }
  // }


  // getFeeTypeFromDescription(ev) {
  //   this.selectedFeeTypeIdInDialog = ev;
  //   for ( let i = 0; i < this.allFeeTypes.length; i++) {
  //     if (this.selectedFeeTypeIdInDialog === this.allFeeTypes[i].id) {
  //       this.selectedFeeTypeNameInDialog = this.allFeeTypes[i].name;
  //     }
  //   }
  // }

}
