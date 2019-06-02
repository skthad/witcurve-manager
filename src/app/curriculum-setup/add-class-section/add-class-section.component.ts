import {Component, OnDestroy, OnInit} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {ConfirmPopupService} from '../../shared/confirm-popup/confirm-popup.service';
import {StandardService} from '../../_service/standard.service';
import {GlobalService} from '../../_service/global.service';
import {AuthenticationService} from '../../_service/auth.service';
import {Subscription} from 'rxjs';
import { GlobalConstantsService } from '../../_service/global-constants.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
    selector: 'app-add-class-section',
    templateUrl: './add-class-section.component.html',
    styleUrls: ['./add-class-section.scss']
})
export class AddClassSectionComponent implements OnInit, OnDestroy {
  /*gradesList = {LKG:{grade: 'LKG',sections: [of sections]}*/
  allGrades = ['NURSERY', 'LKG', 'UKG', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  gradesList = {};
  activeGrade;
  userContext;
  schoolInfoId;
  currentTerm;
  subscriptionList: Subscription[] = [];
  editedSectionCopy;
  userAccessHasWrite;

  constructor(private toastr: ToastrService,
              private confirmPopupService: ConfirmPopupService,
              private standardService: StandardService,
              private globalService: GlobalService,
              private authenticationService: AuthenticationService,
              private authoritiesService: AuthoritiesService,
              private router: Router) {}

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.userAccessHasWrite = this.authoritiesService.hasCurriculumSetupFullAccess();
      this.currentTerm = this.userContext.currentTerm;
      this.getGradeList();
      this.subscriptionList.push(this.confirmPopupService.confirmDelete.subscribe((section) => {
        this.removeSection(section);
      }));
    }
  }

  getGradeList(updated = false, activeGradeName = null) {
    this.gradesList = {};
    this.activeGrade = null;
    this.globalService.getStandardListForSchoolInfo(updated)
      .subscribe((data) => {
        this.updateGradesList(data);
        if (activeGradeName) {
          this.setActiveGrade(this.gradesList[activeGradeName]);
        }
      });
  }

  updateGradesList(data) {
    for (const standard of data) {
      if (standard.active) {
        if (!this.gradesList[standard.grade]) {
          this.gradesList[standard.grade] = {
            grade: standard.grade,
            sections: [],
            termId: this.currentTerm.id,
            classTeacherId: standard.classTeacherId,
            schoolInfo: {
              id: standard.schoolInfo.id
            },
          };
        }
        this.gradesList[standard.grade].sections.push({
          section: standard.section,
          grade: standard.grade,
          id: standard.id,
          termId: this.currentTerm.id,
          classTeacherId: standard.classTeacherId,
          schoolInfo: {
            id: standard.schoolInfo.id
          },
        });
      }

    }
    for (const grade of this.allGrades) {
      if (!this.gradesList[grade]) {
        this.gradesList[grade] = {
          grade: grade,
          sections: [],
          termId: this.currentTerm.id,
          schoolInfo: {
            id: this.schoolInfoId
          },
        }
      }
    }
  }

  getGradeNames() {
    return Object.keys(this.gradesList);
  }

  setActiveGrade(selectedClass) {
    this.activeGrade = JSON.parse(JSON.stringify(selectedClass));
    this.editedSectionCopy = null;
  }

  editSection(section) {
    for (const se of this.activeGrade.sections) {
      se.edit = false;
    }
    section.edit = true;
    this.editedSectionCopy = section.section;
  }

  deleteSection(section) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: section,
      popUpHeader: 'Delete',
      completeMessage: 'Are you Sure? It will detach all that is related to this standard(students and time slots)'});
  }

  removeSection(section) {
    this.standardService.deleteStandard(section.id).subscribe(() => {
      // this.gradesList[grade].sections[sectionIndex] = data;
      // section.edit = false;
      this.getGradeList(true, section.grade);
      this.toastr.success('Section ' + section.section + ' Deleted for class ' +
        section.grade, 'Success', { closeButton: true });
    }, (error) => {
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  addNewSection(grade) {
    for (const se of this.activeGrade.sections) {
      se.edit = false;
    }
    const newSection = {
      section: null,
      add: true,
      grade: grade,
      schoolInfo: {
        id: this.schoolInfoId
      },
    };
    this.activeGrade.sections.push(newSection);
  }

  checkSectionAlreadyExists(section) {
    for (const sc of this.activeGrade.sections) {
      if (!sc.add && sc.section === section.section) {
        if (sc.edit && sc.section === this.editedSectionCopy) {
          return true;
        } else if (sc.edit) {
          return false;
        }
        return true;
      }
    }
    return false;
  }

  saveNewSection(section) {
    if (section.section) {
      if (this.checkSectionAlreadyExists(section)) {
        this.toastr.error('Section already exists', 'Error', { closeButton: true });
        return;
      }
      this.editedSectionCopy = null;
      this.standardService.addNewStandard(section).subscribe((data) => {
        // this.gradesList[grade].sections[sectionIndex] = data;
        // section.edit = false;
        this.getGradeList(true, section.grade);
        this.toastr.success('Section ' + section.section + ' Added for class ' + section.grade, 'Success', {closeButton: true});
      }, error => {
        console.log(error);
        this.removeNewSection(section);
        this.toastr.error(error, 'Error', { closeButton: true });
      });
    } else {
      this.toastr.error('Provide Section name', 'Error', { closeButton: true });
    }
  }

  updateSection(section) {
    if (section.section) {
      if (this.checkSectionAlreadyExists(section)) {
        this.toastr.error('Section already exists', 'Error', { closeButton: true });
        return;
      }
      this.editedSectionCopy = null;
      this.standardService.updateStandard(section).subscribe((data) => {
        // this.gradesList[grade].sections[sectionIndex] = data;
        // section.edit = false;
        this.getGradeList(true, section.grade);
        this.toastr.success('Section Name changed for class ' + section.grade, 'Success', { closeButton: true });
      }, error => {
        console.log(error);
        this.removeNewSection(section);
        this.toastr.error(error, 'Error', { closeButton: true });
      });
    } else {
      this.toastr.error('Provide Section name', 'Error', { closeButton: true });
    }
  }

  removeNewSection(section) {
    this.activeGrade.sections.splice(-1, 1);
  }

  cancelEditSection(section) {
    section.section = this.editedSectionCopy;
    section.edit = false;
    this.editedSectionCopy = null;
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
