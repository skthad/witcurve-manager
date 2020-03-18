import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { SelectClassSectionComponent } from '../select-class-section/select-class-section.component';
import { MatTableDataSource } from '@angular/material';
import { Subscription } from 'rxjs';
import { RecipentService } from './recipent.service';

@Component({
  selector: 'app-recipent',
  templateUrl: './recipents.component.html',
  styles: [
    `.background-w, .cs-container, .message, .title {
      width: 60% !important;
      margin: 10px auto;
      text-align: left;
      background-color: #ffffff;
    }

    .background-w {
      padding: 10px 20px;
    }

    .example-margin {
      margin-right: 10px;
    }

    .message, .title {
      padding: 20px;
    }`
  ]
})
export class RecipentsComponent implements OnInit, OnDestroy {
  allOption = false;
  staffs = false;
  allStudents = false;
  selectStudents = false;
  csFormatted = [];
  classTeacherStandardOptionChecked = true;
  @ViewChild(SelectClassSectionComponent) selectClassSectionComponent: SelectClassSectionComponent;
  @Output() filterChanged = new EventEmitter();
  subscriptionList: Subscription[] = [];

  @Input() hasStaffNoticeFullAccess = true;
  @Input() hasAllStudentNoticeFullAccess = true;
  @Input() hasStudentNoticeFullAccess = true;
  @Input() isClassTeacher = false;
  @Input() isNoticePage = false;
  @Input() classTeacherStandardId;
  @Input() classTeacherStandardName;
  @Input() addAllOption = false;
  @Input() addBackgroundW = true;
  @Input() selectedValue;
  @Input() selectedStandardIds;
  @Input() isEditMode = true;

  constructor(private recipentService: RecipentService) {}

  ngOnInit() {
    this.subscriptionList.push(this.recipentService.recipentUpdated.subscribe(() => {
      this.setInitialData();
    }));
    if (this.isClassTeacher && this.hasStudentNoticeFullAccess && this.isNoticePage) {
      this.standardSelectedByClassTeacher();
    }
    this.updateSelectedValue();
  }

  setInitialData() {
    this.staffs = false;
    this.allStudents = false;
    this.selectStudents = false;
    this.allOption = false;
    this.csFormatted = [];
    this.selectClassSectionComponent.setAllUnselected();
  }

  classesSelected(ev) {
    this.csFormatted = ev;
    this.filterChanged.emit({
      type: 'csFormatted',
      value: this.csFormatted
    });
    if (this.isAnySelectedSection()) {
      this.selectStudents = true;
      this.filterChanged.emit({
        type: 'selectStudents',
        value: this.selectStudents
      });
    } else {
      this.selectStudents = false;
      this.filterChanged.emit({
        type: 'selectStudents',
        value: this.selectStudents
      });
    }
  }

  standardSelectedByClassTeacher() {
    const csFormatted = [{
      sections: [{
        stdId: this.classTeacherStandardId,
        isSelected: this.classTeacherStandardOptionChecked
      }],
    }];
    this.filterChanged.emit({
      type: 'csFormatted',
      value: csFormatted
    });
    this.filterChanged.emit({
      type: 'selectStudents',
      value: this.classTeacherStandardOptionChecked
    });
    this.classTeacherStandardOptionChecked = false;
  }

  unitCsUnChecked(s) {
    s.isSelected = false;
    this.classesSelected(this.csFormatted);
  }


  isAnySelectedSection() {
    for (const std of this.csFormatted) {
      for (const sec of std.sections) {
        if (sec.isSelected) {
          return true;
        }
      }
    }
    return false;
  }

  selectClassClick(e) {
    e.preventDefault();
    this.allStudents = false;
    this.allOption = false;
  }

  allOptionsChanged() {
    if (this.addAllOption) {
      this.allStudents = false;
      this.selectStudents = false;
      this.staffs = false;
      this.filterChanged.emit({
        type: 'all',
        value: this.allOption
      });
    }
  }

  staffChanged() {
    this.allOption = false;
    if (this.isNoticePage) {
      this.allStudents = false;
    }
    this.filterChanged.emit({
      type: 'staffs',
      value: this.staffs
    });
  }

  allStudentsChecked() {
    this.allOption = false;
    this.selectStudents = false;
    if (this.isNoticePage) {
      this.staffs = false;
    }
    this.filterChanged.emit({
      type: 'allStudents',
      value: this.allStudents
    });
  }

  updateSelectedValue() {
    if (this.selectedValue) {
      switch (this.selectedValue) {
        case 'ALL':
          this.allOption = true;
          break;
        case 'PARENT':
          if (this.selectedStandardIds && this.selectedStandardIds.length > 0) {
            this.selectStudents = true;
          } else {
            this.allStudents = true;
          }
          break;
        case 'STAFF':
          this.staffs = true;
          break;
        default:
          break;
      }
    }
  }

  selectStudentsChecked() {
    if (this.isEditMode) {
      if (this.selectStudents) {
        this.allStudents = false;
        this.allOption = false;
        this.selectClassSectionComponent.openDialog();
      } else {
        this.setInitialData();
      }
      this.filterChanged.emit({
        type: 'selectStudents',
        value: this.selectStudents
      });
    }
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
