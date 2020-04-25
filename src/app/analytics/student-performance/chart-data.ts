const colors = ['#A3A1FB', '#FF8373', '#56D9FE', '#FFDA83', '#5FE3A1', '#FF6565'];

export const studentExamData = [
  {
    name: 'Rajesh Rathod',
    section: 'A',
    1: 93,
    2: 87,
    3: 94,
    4: 93
  }, {
    name: 'Srujan Thadagoppulaa',
    section: 'A',
    1: 92,
    2: 93,
    3: 87,
    4: 92
  }, {
    name: 'Kurra Chirudeep',
    section: 'B',
    1: 90,
    2: 82,
    3: 87,
    4: 80
  }, {
    name: 'Ragava K',
    section: 'A',
    1: 87,
    2: 80,
    3: 87,
    4: 80
  }, {
    name: 'yashwanth seelam',
    section: 'A',
    1: 85,
    2: 79,
    3: 85,
    4: 78
  }, {
    name: 'shravan bharadwaja',
    section: 'B',
    1: 80,
    2: 78,
    3: 75,
    4: 78
  }, {
    name: 'bharghav reddy',
    section: 'B',
    1: 45,
    2: 46,
    3: 50,
    4: 48
  }, {
    name: 'Harsha kommar',
    section: 'B',
    1: 45,
    2: 43,
    3: 42,
    4: 47
  }, {
    name: 'rama raju',
    section: 'A',
    1: 43,
    2: 42,
    3: 45,
    4: 43
  }, {
    name: 'sathwik sai',
    section: 'B',
    1: 43,
    2: 40,
    3: 42,
    4: 39
  }
];

export const chartWithAverageLine = {
  title: 'Average Performance Chart',
  type: 'ComboChart',
  data: [
    /*    ['A', 90, 71],
        ['B', 56, 71],
        ['C', 89, 71],
        ['D', 50, 71],*/
  ],
  columnNames: ['Section', 'Section', 'Class'],
  options: {
    colors: colors, backgroundColor: '#fafafa',
    chartArea: {
      width: '70%',
      height: '70%'
    },
    vAxis: {title: 'Average Percentage', minValue: 0, maxValue: 100},
    hAxis: {title: 'Section'},
    seriesType: 'bars',
    series: {1: {type: 'line'}},
    animation: {
      duration: 500,
      easing: 'out',
    }
  },
  width: 1200,
  height: 500
};

export const PeriodicTestsData = [{
  "createdBy": "1000-cbse-admin",
  "createdDate": "2019-07-25T12:11:00Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2019-09-02T13:58:00Z",
  "bindingId": "04dee212-bf1d-48a9-a01b-35e2a5788ab6",
  "name": "Mathematics Test",
  "description": "",
  "dateList": ["2019-10-22", "2019-10-29", "2019-11-05", "2019-11-08", "2019-11-19", "2019-11-26", "2019-12-03", "2019-12-06", "2019-12-10", "2020-01-07", "2020-01-10", "2020-01-21", "2020-01-28", "2020-01-31", "2020-02-04", "2020-02-07"],
  "grades": ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"]
}, {
  "createdBy": "1000-cbse-admin",
  "createdDate": "2019-09-05T10:20:44Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2019-09-05T10:24:54Z",
  "bindingId": "43615053-9745-4a98-9464-d0340598ebb7",
  "name": "Artificial Intelligence",
  "description": "Periodic test on artificial intelligence.",
  "dateList": ["2019-09-17", "2019-09-24"],
  "grades": ["VII", "VIII"]
}, {
  "createdBy": "1000-cbse-admin",
  "createdDate": "2019-07-14T13:39:44Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2019-07-18T18:04:29Z",
  "bindingId": "e5c18d5b-279e-4eb3-a13b-7b0d41ae6839",
  "name": "English Grammar",
  "description": "",
  "dateList": ["2019-08-28"],
  "grades": ["VII", "VIII", "IX", "X"]
}, {
  "createdBy": "1000-cbse-admin",
  "createdDate": "2019-07-18T11:18:24Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2019-07-27T14:49:29Z",
  "bindingId": "76f63fb4-0a69-4f4d-9c47-1ae3512fa9ab",
  "name": "Weekend Test-III",
  "description": "On Every Saturday",
  "dateList": ["2019-08-17"],
  "grades": ["NURSERY", "LKG", "UKG", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"]
}, {
  "createdBy": "1000-cbse-admin",
  "createdDate": "2019-08-07T10:01:34Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2019-09-04T13:09:34Z",
  "bindingId": "730e4b86-f402-4d5c-8b64-17c3e87cfcc1",
  "name": "Algebra",
  "description": "dvdgnn",
  "dateList": ["2019-08-08", "2019-08-16", "2019-08-29", "2019-08-31", "2019-09-05"],
  "grades": ["VII", "VIII", "IX", "X"]
}, {
  "createdBy": "1000-cbse-admin",
  "createdDate": "2019-07-27T15:36:50Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2019-08-07T18:46:24Z",
  "bindingId": "834a7844-f7d8-4b9d-9026-f1723c6702c0",
  "name": "Periodic Table",
  "description": "NO RETEST WILL BE CODUCTED FOR ANY WEEKLY ASSESSMENTS OR TERM EXAMINATIONS. IN CASE OF SUDDEN HOLIDAY ON ANY TUESDAY/ FRIDAY THE TEST WILL BE CONDUCTED ON THE FOLLOWING WORKING DAY. ",
  "dateList": ["2019-08-02", "2019-08-03", "2019-08-04", "2019-08-05", "2019-08-06", "2019-08-07", "2019-08-08", "2019-08-09", "2019-08-19", "2019-08-22", "2019-08-24"],
  "grades": ["VIII", "IX", "X"]
}, {
  "createdBy": "1000-cbse-admin",
  "createdDate": "2019-07-28T09:24:49Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2019-07-28T11:15:21Z",
  "bindingId": "c7985fe2-fb3b-44f3-afce-d5f6035fad16",
  "name": "Aptitude",
  "description": "",
  "dateList": ["2019-08-01"],
  "grades": ["VI", "VII", "VIII", "IX", "X"]
}];

export const examsData = [{
  "createdBy": "1000-cbse-admin",
  "createdDate": "2020-03-13T15:41:47Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2020-03-13T15:41:47Z",
  "id": 1089,
  "schoolInfoId": 1000,
  "status": "DRAFT",
  "name": "HALFERLY",
  "startDate": "2020-03-26",
  "endDate": "2020-03-31"
}, {
  "createdBy": "1000-cbse-admin",
  "createdDate": "2020-03-13T15:41:17Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2020-03-13T15:41:17Z",
  "id": 1088,
  "schoolInfoId": 1000,
  "status": "DRAFT",
  "name": "Unit Test 3",
  "startDate": "2020-03-20",
  "endDate": "2020-03-27"
}, {
  "createdBy": "1000-cbse-admin",
  "createdDate": "2020-03-16T08:51:41Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2020-03-16T08:52:33Z",
  "id": 1091,
  "schoolInfoId": 1000,
  "status": "PUBLISHED",
  "name": "Final",
  "startDate": "2020-03-20",
  "endDate": "2020-03-27",
  "grades": ["IX"]
}, {
  "createdBy": "1000-cbse-admin",
  "createdDate": "2020-03-13T15:41:00Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2020-03-13T15:41:00Z",
  "id": 1087,
  "schoolInfoId": 1000,
  "status": "DRAFT",
  "name": "Unit Test 2",
  "startDate": "2020-03-19",
  "endDate": "2020-03-26"
}, {
  "createdBy": "1000-cbse-admin",
  "createdDate": "2020-03-13T15:40:45Z",
  "lastModifiedBy": "1000-cbse-admin",
  "lastModifiedDate": "2020-03-13T15:40:45Z",
  "id": 1086,
  "schoolInfoId": 1000,
  "status": "DRAFT",
  "name": "Unit Test 1 ",
  "startDate": "2020-03-13",
  "endDate": "2020-03-19"
}]

