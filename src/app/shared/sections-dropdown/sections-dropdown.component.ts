import {Component, OnInit, Input, Output, EventEmitter, OnChanges} from '@angular/core';
import {GlobalService} from '../../_service/global.service';
import {AuthenticationService} from '../../_service/auth.service';

@Component({
  selector: 'sections-dropdown',
  templateUrl: './sections-dropdown.component.html',
})
export class SectionsDropdownComponent implements OnInit, OnChanges {
  gradesList = [];
  @Input() selectedGrade;
  @Input() selectedGrades = [];
  @Input() multiple = false;
  /***if multiple use sectionsChanged***/
  @Output() sectionsChanged = new EventEmitter();
  /***if not multiple use sectionChanged***/
  @Output() sectionChanged = new EventEmitter();
  @Input() sections = [];
  @Input() section;
  /*..true when multiple grades can be selected*/
  @Input() multipleGrades;
  /***contains sections for all the grades selected***/
  allGradeSections = [];
  constructor(private globalService: GlobalService,
              private authenticationService: AuthenticationService) {}

  ngOnInit() {
    this.authenticationService.getUserContextObservable().subscribe((data) => {
      this.getGradeList();
    });
  }

  ngOnChanges(changes?: any) {
    if (changes.selectedGrades && changes.selectedGrades.currentValue) {
      this.updateAllGradeSections();
    }
  }

  getGradeList() {
    this.globalService.getStandardListForSchool()
      .subscribe((data) => {
        this.updateGradesList(data);
      });
  }

  updateGradesList(data) {
    for (const standard of data) {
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
      if (this.multipleGrades) {
        this.updateAllGradeSections();
      }
    }
  }

  updateAllGradeSections() {
    this.allGradeSections = [];
    for (const grade of this.selectedGrades) {
      for (const section of this.gradesList[grade].sections) {
        this.allGradeSections.push({...section})
      }
    }
  }

  sectionsSelected() {
    if (this.multiple) {
      this.sectionsChanged.emit(this.sections);
    } else if (!this.multipleGrades) {
      this.sectionChanged.emit(this.section);
    } else {
      this.sectionsChanged.emit(this.allGradeSections);
    }
  }
}
