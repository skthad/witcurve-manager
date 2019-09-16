import {Component, Inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ConfirmPopupService} from '../../../shared/confirm-popup/confirm-popup.service';
import {AuthoritiesService} from '../../../_service/authorities.service';
import {AuthenticationService} from '../../../_service/auth.service';
import {Router} from '@angular/router';
import {switchMap} from 'rxjs/operators';
import {SubjectService} from '../../../_service/subject.service';
import {ToastrService} from 'ngx-toastr';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';

@Component({
  selector: 'app-add-subject-course',
  templateUrl: './add-subject-course.component.html',
  styleUrls: ['./add-subject-course.component.scss']
})
export class AddSubjectCourseComponent implements OnInit {

  subscriptionList = [];

  userContext;
  schoolInfoId;

  course;
  grade;

  filteredMasterSubjects = [];
  subjectCourseForm: FormGroup;
  newMasterSubject = false;

  userAccessHasWrite;
  mandatory;
  elective;

  constructor(private dialogRef: MatDialogRef<AddSubjectCourseComponent>,
              @Inject(MAT_DIALOG_DATA) public data,
              private confirmPopupService: ConfirmPopupService,
              private authenticationService: AuthenticationService,
              private authoritiesService: AuthoritiesService,
              private subjectService: SubjectService,
              private router: Router,
              private fb: FormBuilder,
              private toastr: ToastrService) { }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.userAccessHasWrite = this.authoritiesService.hasCurriculumSetupFullAccess();
      this.grade = this.data.grade;
      this.setCourse();
      this.subscriptionList.push(
        this.confirmPopupService.confirmDelete.subscribe((data) => {
          if (data.popupType === 'newMasterSubject') {
            this.confirmAddNewMasterSubject(data.masterSubject);
          }
        }),
      );

      // set grade from data
    }
  }

  setCourse() {
    if (this.data.course) {
      this.course = this.data.course;
      this.mandatory = this.course['mandatory'];
      this.elective = this.course['elective'];
      this.course['masterSubjectDisabled'] = true;
    } else {
      this.mandatory = true;
      this.elective = false;
      this.course = {
        id: null,
        grade: this.grade,
        schoolInfoId: this.schoolInfoId,
      };
    }
    this.autoPopulateMasterCode();
    this.newMasterSubject = false;
  }

  autoPopulateMasterCode() {
    this.subjectCourseForm = this.fb.group({
      'masterSubject': [
        {
          value: this.course && this.course['masterSubject'] ? this.course['masterSubject'] : '',
          disabled: this.course['masterSubjectDisabled']
        }, Validators.required],
      'courseCode': [this.course && this.course['courseCode'] ? this.course['courseCode'] : '', Validators.required],
      'courseType': [this.course && this.course['courseType'] ? this.course['courseType'] : 'SCHOLASTIC', Validators.required],
      'description': [this.course && this.course['description'] ? this.course['description'] : ''],
      'displayName': [
        {
          value: this.course && this.course['displayName'] ? this.course['displayName'] : '',
          disabled: this.isRestrictDisplayNameAsMasterSubject
        }, Validators.required],
    });

    this.subjectCourseForm
      .get('masterSubject')
      .valueChanges
      .pipe(
        switchMap(value => {
            if (value.length > 3) {
              return this.subjectService.searchMasterSubject(value);
            }
            this.newMasterSubject = false;
            return [];
          }
        )
      )
      .subscribe(masterSubjects => {
        this.filteredMasterSubjects = masterSubjects;
        this.newMasterSubject = this.checkForNewMasterSubject(masterSubjects);
      });
  }

  onSelectionChanged($event) {
    this.newMasterSubject = false;
    this.onMasterSubjectChange();
  }

  checkForNewMasterSubject(masterSubjects) {
    for (const subject of masterSubjects) {
      if (subject.name === this.subjectCourseForm.get('masterSubject').value) {
        return false;
      }
    }
    return true;
  }

  confirmAddNewMasterSubject(masterSubject) {
    this.subjectService.createMasterSubject({name: masterSubject}).subscribe((data) => {
      this.toastr.success('Master Subject Added', 'Success', {closeButton: true});
      this.newMasterSubject = false;
    }, (error) => {
      console.log(error);
      this.newMasterSubject = true;
      this.toastr.error(error, 'Error', {closeButton: true});
    });
  }

  addNewMasterSubject() {
    const masterSubject = this.subjectCourseForm.get('masterSubject').value;
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({
      data: {masterSubject: masterSubject.trim(), popupType: 'newMasterSubject'},
      completeMessage: `Do you want to add ${masterSubject} as Master Subject?`, popUpHeader: 'Add Master Subject'
    });
  }

  displayFn(subject): string | undefined {
    return subject.name ? subject.name : subject;
  }

  markFormGroupTouched(formGroup: FormGroup) {
    (<any>Object).values(formGroup.controls).forEach(control => {
      control.markAsTouched();

      if (control.controls) {
        this.markFormGroupTouched(control);
      }
    });
  }

  saveSectionDetails() {
    if (this.newMasterSubject) {
      this.toastr.error('Master Subject should be added before adding course', 'Error', {closeButton: true});
      return;
    }
    if (!this.subjectCourseForm.valid) {
      this.markFormGroupTouched(this.subjectCourseForm);
      return;
    }
    this.course = this.course || {};
    this.course = Object.assign(this.course, this.subjectCourseForm.value);
    this.course['masterSubject'] = this.masterSubjectValue;
    this.course['displayName'] = this.subjectCourseForm.get('displayName').value;
    this.course['mandatory'] = this.mandatory;
    this.course['elective'] = this.elective;

    if (this.course['id']) {
      // update course course code should be here
      this.subjectService.updateCourse(this.course).subscribe((data) => {
        this.dialogRef.close();
        this.toastr.success('Course Updated', 'Success', {closeButton: true});
      }, (error) => {
        console.log(error);
        this.toastr.error(error, 'Error', {closeButton: true});
      });
    } else {
      this.subjectService.createCourse(this.course).subscribe((data) => {
        this.dialogRef.close();
        this.toastr.success('Course Added', 'Success', {closeButton: true});
      }, (error) => {
        console.log(error);
        this.toastr.error(error, 'Error', {closeButton: true});
      });
    }
  }

  onMasterSubjectChange() {
    if (this.isRestrictDisplayNameAsMasterSubject) {
      this.subjectCourseForm.get('displayName').setValue(this.masterSubjectValue);
    }
  }

  get masterSubjectValue() {
    if (this.subjectCourseForm.get('masterSubject').value.name) {
      return this.subjectCourseForm.get('masterSubject').value.name;
    } else {
      return this.subjectCourseForm.get('masterSubject').value;
    }
  }

  courseTypeChanged() {
    if (!this.isScholastic) {
      this.mandatory = false;
      this.elective = false;
      this.setDisplayNameRestriction(false);
    }
  }

  // this block executes before changing effective value
  toggleElective() {
    this.setDisplayNameRestriction(!this.elective);
  }

  setDisplayNameRestriction(elective) {
    if (!elective) {
      this.subjectCourseForm.controls['displayName'].disable();
    } else {
      this.subjectCourseForm.controls['displayName'].enable();
    }
  }

  cancelSectionDetails() {
    this.dialogRef.close();
  }

  get isRestrictDisplayNameAsMasterSubject() {
    return !this.elective;
  }

  get isScholastic() {
    return this.subjectCourseForm.get('courseType').value === 'SCHOLASTIC';
  }

}
