import {Component, OnInit, Input, Output, EventEmitter} from '@angular/core';
import {GlobalService} from '../../_service/global.service';
import {AuthenticationService} from '../../_service/auth.service';

@Component({
  selector: 'sections-dropdown',
  templateUrl: './sections-dropdown.component.html',
})
export class SectionsDropdownComponent implements OnInit {
  gradesList = [];
  @Input() selectedGrade;
  @Input() multiple = false;
  /***if multiple use sectionsChanged***/
  @Output() sectionsChanged = new EventEmitter();
  /***if not multiple use sectionChanged***/
  @Output() sectionChanged = new EventEmitter();
  @Input() sections = [];
  @Input() section;
  constructor(private globalService: GlobalService,
              private authenticationService: AuthenticationService) {}

  ngOnInit() {
    this.authenticationService.getUserContextObservable().subscribe((data) => {
      this.getGradeList();
    });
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
    }
  }

  sectionsSelected() {
    if (this.multiple) {
      this.sectionsChanged.emit(this.sections);
    } else {
      this.sectionChanged.emit(this.section);
    }
  }
}
