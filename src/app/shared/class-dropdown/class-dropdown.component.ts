import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {GlobalService} from '../../_service/global.service';
import {AuthenticationService} from 'src/app/_service/auth.service';

@Component({
  selector: 'class-dropdown',
  templateUrl: './class-dropdown.component.html',
})
export class ClassDropdownComponent implements OnInit {
  @Input() selectedClass;
  @Input() selectedClasses = [];
  @Input() multiple;
  @Output() classChanged = new EventEmitter();
  @Output() classesChanged = new EventEmitter();

  @Input() isCustomGradesList = false;
  @Input() gradesList = [];
  constructor(private globalService: GlobalService,
              private authenticationService: AuthenticationService) {}

  ngOnInit() {
    console.log("in class");
    if (!this.isCustomGradesList) {
      this.authenticationService.getUserContextObservable().subscribe((data) => {
        if (data.currentUser.type === 'TEACHING_STAFF') {
          this.updateGradesList(data.staffStandards);
        } else {
          this.getGradeList();
        }
      });
    }
  }

  getGradeList() {
    this.globalService.getStandardListForSchoolInfo()
      .subscribe((data) => {
        this.updateGradesList(data);
      });
  }

  updateGradesList(data) {
    for (const standard of data) {
      if (this.gradesList.indexOf(standard.grade) < 0) {
        this.gradesList.push(standard.grade);
      }
    }
  }

  classSelected() {
    if (this.multiple) {
      this.classesChanged.emit(this.selectedClasses);
    } else {
      this.classChanged.emit(this.selectedClass);
    }
  }
}
