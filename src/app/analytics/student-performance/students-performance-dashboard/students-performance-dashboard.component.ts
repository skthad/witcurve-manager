import {Component, OnInit} from '@angular/core';
import {AuthenticationService} from '../../../_service/auth.service';
import {GlobalService} from '../../../_service/global.service';
import {Router} from '@angular/router';
import {GlobalConstantsService} from '../../../_service/global-constants.service';
import {forkJoin} from 'rxjs';

@Component({
  selector: 'app-student-performance-dashboard',
  templateUrl: './students-performance-dashboard.component.html',
  styleUrls: ['../student-performance.component.scss']
})
export class StudentsPerformanceDashboardComponent implements OnInit {
  constructor(private authService: AuthenticationService,
              private globalService: GlobalService,
              private globalConstantService: GlobalConstantsService,
              private router: Router) { }


  baseClassList = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'LKG', 'UKG', 'NURSERY'];
  classesNames: any;
  schoolClassList: any[] = [];
  schoolClassWithSectionsList: any = {};
  /***{
   * grade: {
   *  section: {
   *    studentsCount: {male: 10, female: 20, total: 30},
   *    examsOrTests: {examId: {percentage: '10%'}}
   *  }
   * }
   * }*/
  completeDetailsObj: any = {};
  startDate: any;
  endDate: any;
  schoolInfoId: any;
  userContext: any;
  strengthData = {
    NURSERY: {
      A: {
        M: '4',
        F: '8',
        T: '12'
      }
    },
    LKG: {
      A: {
        M: '6',
        F: '5',
        T: '11'
      }, B: {
        M: '3',
        F: '2',
        T: '5'
      }
    },
    UKG: {
      B: {
        M: '5',
        F: '6',
        T: '11'
      }
    },
    I: {
      A: {
        M: '54',
        F: '21',
        T: '76'
      }
    },
    II: {
      A: {
        M: '45',
        F: '32',
        T: '77'
      }
    },
    III: {
      A: {
        M: '25',
        F: '35',
        T: '60'
      }
    },
    IV: {
      A: {
        M: '25',
        F: '18',
        T: '43'
      }
    },
    V: {
      A: {
        M: '46',
        F: '16',
        T: '62'
      }, B: {
        M: '18',
        F: '13',
        T: '41'
      }, C: {
        M: '25',
        F: '15',
        T: '40'
      }
    },
    VI: {
      A: {
        M: '35',
        F: '25',
        T: '60'
      }
    },
    VII: {
      A: {
        M: '25',
        F: '15',
        T: '40'
      }
    },
    VIII: {
      A: {
        M: '49',
        F: '39',
        T: '88'
      }
    },
    IX: {
      A: {
        M: '75',
        F: '25',
        T: '100'
      }
    },
    X: {
      A: {
        M: '86',
        F: '45',
        T: '131'
      }, B: {
        M: '67',
        F: '85',
        T: '152'
      }
    },
    XI: {
      A: {
        M: '100',
        F: '47',
        T: '147'
      }, B: {
        M: '75',
        F: '19',
        T: '94'
      }
    },
  };

  ngOnInit() {
    this.userContext = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    this.startDate = new Date(new Date().getFullYear(), 0, 1);
    this.endDate = new Date(new Date().getFullYear() + 1, 0, 1);
    this.classesNames = this.globalConstantService.getClassWithNames();

    this.updateData();
  }

  updateData() {
    forkJoin(
      this.globalService.getStandardListForSchoolInfo()
    ).subscribe((res) => {
      this.updateStandardList(res[0]);
    });
  }

  updateStandardList(data) {
    this.schoolClassWithSectionsList = {};
    this.schoolClassList = [];
    data.forEach(element => {
      if (this.baseClassList.indexOf(element.grade) !== -1) {
        if (!this.schoolClassList.includes(element.grade)) {
          this.schoolClassList.push(element.grade);
          this.schoolClassWithSectionsList[element.grade] = {sections: []};
          this.completeDetailsObj[element.grade] = {};
        }
        if (!this.schoolClassWithSectionsList[element.grade]['sections'].includes(element.section)) {
          this.schoolClassWithSectionsList[element.grade]['sections'].push(element.section);
        }
        this.completeDetailsObj[element.grade][element.section] = {};
      }
    });
  }

  redirectToClass(grade) {
    this.router.navigate([`/analytics/student_performance/${grade}`]);
  }
}
