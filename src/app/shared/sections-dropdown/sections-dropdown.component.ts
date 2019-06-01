import {Component, OnInit, Input, Output, EventEmitter, OnChanges} from '@angular/core';
import {GlobalService} from '../../_service/global.service';
import {AuthenticationService} from '../../_service/auth.service';
import { StaffService } from '../../_service/staff.service';

@Component({
  selector: 'sections-dropdown',
  templateUrl: './sections-dropdown.component.html',
})
export class SectionsDropdownComponent implements OnInit, OnChanges {
  gradesList = [];

  @Input() selectedGrade;
  /***when multiple grades are selected*/
  @Input() selectedGrades = [];
  @Input() multiple = false;
  /***if multiple select dropdown, use sectionsChanged***/
  @Output() sectionsChanged = new EventEmitter();
  /***if not multiple select dropdown, use sectionChanged***/
  @Output() sectionChanged = new EventEmitter();
  @Input() selectedSections = [];
  @Input() selectedSection;
  /***true when multiple grades can be selected*/
  @Input() multipleGrades;
  /***contains sections for all the grades selected***/
  allGradeSections = [];

  /***true when you want custom sections to be show in dropdown*/
  @Input() isCustomSections = false;
  @Input() isAllSectionsSelectedBasedOnClass = false;
  @Input() sectionsData = [];
  customMultipleSections = [];
  isTeachingStaff = false;
  userContext;
  constructor(private globalService: GlobalService,
              private authenticationService: AuthenticationService) {}

  ngOnInit() {
    console.log("in sections dropdown init");
    if (!this.isCustomSections) {
      this.authenticationService.getUserContextObservable().subscribe((data) => {
        this.userContext = data;
        if (data.currentUser.type === 'TEACHING_STAFF') {
          this.isTeachingStaff = true;
        } else {
          this.isTeachingStaff = false;
        }
        this.getGradeList();
      });
    } else {
      this.updateGradesList(this.sectionsData);
    }
  }

  ngOnChanges(changes?: any) {
    if (changes.selectedGrades && changes.selectedGrades.currentValue) {
      if (!this.isCustomSections) {
        this.updateAllGradeSections();
      } else {
        this.updateCustomeGradeSections();
      }
    }
  }

  getGradeList() {
    if (!this.isTeachingStaff) {
      this.globalService.getStandardListForSchoolInfo()
        .subscribe((data) => {
          this.updateGradesList(data);
        });
    } else {
      this.updateGradesList(this.userContext.staffStandards);
    }
  }

  updateGradesList(data) {
    if (data) {
      for (const standard of data) {
        if (standard.active) {
          if (!this.gradesList[standard.grade]) {
            this.gradesList[standard.grade] = {
              grade: standard.grade,
              sections: [],
              classTeacherId: standard.classTeacherId,
              school: {
                id: standard.schoolInfo.id
              },
            };
          }
          this.gradesList[standard.grade].sections.push({
            section: standard.section,
            grade: standard.grade,
            id: standard.id,
            classTeacherId: standard.classTeacherId,
            school: {
              id: standard.schoolInfo.id
            },
          });
        }
      }
      if (this.multipleGrades && !this.isCustomSections) {
        this.updateAllGradeSections();
      } else {
        this.updateCustomeGradeSections();
      }
    }
  }

  updateAllGradeSections() {
    this.allGradeSections = [];
    if (this.isAllSectionsSelectedBasedOnClass) {
      this.selectedSections = [];
    }
    for (const grade of this.selectedGrades) {
      for (const section of this.gradesList[grade].sections) {
        this.allGradeSections.push({...section});
        if (this.isAllSectionsSelectedBasedOnClass && !this.selectedSections.includes(section.id)) {
          this.selectedSections.push(section.id);
        }
      }
    }
    if (this.isAllSectionsSelectedBasedOnClass && this.selectedSections) {
      this.sectionsChanged.emit(this.selectedSections);
    }
  }

  updateCustomeGradeSections() {
    this.customMultipleSections = [];
    if (this.isAllSectionsSelectedBasedOnClass) {
      this.selectedSections = [];
    }
    for (const grade of this.selectedGrades) {
      for (const section of this.gradesList[grade].sections) {
        this.customMultipleSections.push({...section});
        if (this.isAllSectionsSelectedBasedOnClass && !this.selectedSections.includes(section.id)) {
          this.selectedSections.push(section.id);
        }
      }
    }
    if (this.isAllSectionsSelectedBasedOnClass && this.selectedSections) {
      this.sectionsChanged.emit(this.selectedSections);
    }
  }

  sectionsSelected() {
    if (this.multiple) {
      this.sectionsChanged.emit(this.selectedSections);
    } else if (!this.multipleGrades) {
      this.sectionChanged.emit(this.selectedSection);
    } else {
      this.sectionsChanged.emit(this.selectedSections);
    }
  }
}
