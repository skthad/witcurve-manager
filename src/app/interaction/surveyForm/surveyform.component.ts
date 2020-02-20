import {Component, Input, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../_service/auth.service';
import {SurveyFormService} from '../../_service/surveyForm.service';
import {ToastrService} from 'ngx-toastr';
import {FeeTypeDialogComponent} from '../../accounts/fee-structure/Fee-Type-Dialog/Fee-TypeDialog.component';
import {EditSectionDialogComponent} from './Edit-Section-Dialog/edit-sectionDialog.component';
import {MatDialog} from '@angular/material/dialog';
import {CreateSectionComponent} from './Create-Section-Dialog/create-section.component';

@Component({
  selector: 'app-survey-form',
  templateUrl: './surveyform.component.html',
  styleUrls: ['./surveyform.component.scss']
})

export class SurveyFormComponent implements OnInit {
  @Input() userContext;
  @Input() schoolInfoId;
  selectedCheckbox = 'ALL';
  listOfSurveyForms = [];
  disaplayFirstpage = true;
  displaySeconPage = false;
  displayThirdStep = false;

  selectedFormDetails = null;
  formName = null;
  formDescription = null;
  keepSectionExpanded = false;
  formStatus = null;
  formType = null;
  sectionsAndQuestions = [];
  newQuestion = [];
  editQuestion = false;
  linearScaleVlaues;

  constructor(private router: Router,
              public dialog: MatDialog,
              private authenticationService: AuthenticationService,
              private toastr: ToastrService,
              private surveyFormService: SurveyFormService) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
    }
    this.getSurveyFormList();
  }

  getSurveyFormList() {
    this.surveyFormService.getBySchoolInfoId(this.schoolInfoId).subscribe(data => {
      this.listOfSurveyForms = data;
    });
  }

  contentToBeDisplayedChenged(ev) {
    this.selectedCheckbox = ev;
  }

  goToFirstPage() {
    this.selectedFormDetails = null;
    this.formName = null;
    this.formDescription = null;
    this.formStatus = null;
    this.formType = null;
    this.getSurveyFormList();
    this.displaySeconPage = false;
    this.displayThirdStep = false;
    this.disaplayFirstpage = true;
  }

  selectedSurvey(formId) {
    this.surveyFormService.getById(formId).subscribe(data => {
      this.disaplayFirstpage = false;
      this.displaySeconPage = true;
      this.selectedFormDetails = data;
      if (this.selectedFormDetails.sections !== undefined) {
        this.surveyFormService.getByFormId(formId).subscribe(r1 => {
          this.sectionsAndQuestions = r1;
          console.log(this.sectionsAndQuestions);
        });
        this.displayThirdStep = true;
      }
    });
  }

  creatNewForm() {
    this.disaplayFirstpage = false;
    this.displaySeconPage = true;
    this.formName = null;
    this.formDescription = null;
    // this.formStatus = null;
    this.formType = null;
    this.selectedFormDetails = null;
    this.selectedFormDetails = {
      'name': '',
      'description': '',
      'status': 'DRAFT',
      'type': this.formType,
      'creator': 'SCHOOL_BOARD',
      'schoolInfoId': this.schoolInfoId,
      'standards': []
    };
    console.log(this.selectedFormDetails);
  }

  onSavingFormTitleDesc() {
    console.log(this.selectedFormDetails);
    if (this.selectedFormDetails.id) {
      this.surveyFormService.updateForm(this.selectedFormDetails).subscribe(() => {
        this.toastr.success('Updated', 'Success');
        this.displayThirdStep = true;
      }, (err) => {
        this.toastr.error(err);
      });
    }
    if ((this.selectedFormDetails.type === 'ALL') && !this.selectedFormDetails.id) {
      this.surveyFormService.createFormForAll(this.selectedFormDetails).subscribe(() => {
        this.toastr.success('New Form Created', 'Success');
      }, (err) => {
        this.toastr.error(err);
      });
    }
    if ((this.selectedFormDetails.type === 'STAFF') && !this.selectedFormDetails.id) {
      this.surveyFormService.createFormForStaff(this.selectedFormDetails).subscribe(() => {
        this.toastr.success('New Form Created', 'Success');
      }, (err) => {
        this.toastr.error(err);
      });
    }
    if ((this.selectedFormDetails.standards !== undefined) && !this.selectedFormDetails.id) {
      this.surveyFormService.createFormforStandards(this.selectedFormDetails).subscribe(() => {
        this.toastr.success('New Form Created', 'Success');
      }, (err) => {
        this.toastr.error(err);
      });
    }
    if ((this.selectedFormDetails.standards === undefined) && !this.selectedFormDetails.id) {
      this.surveyFormService.createFormForAllParents(this.selectedFormDetails).subscribe(() => {
        this.toastr.success('New Form Created', 'Success');
      }, (err) => {
        this.toastr.error(err);
      });
    }
  }

  editCreateSectionDialog(rowNumber) {
    const dialogRef = this.dialog.open(EditSectionDialogComponent, {
      width: '25%',
      data: {
        selectedFormDetails: this.selectedFormDetails,
        order: rowNumber,
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      this.selectedSurvey(result);
    });
  }

  openCreateSectionDialog() {
    const dialogRef = this.dialog.open(CreateSectionComponent, {
      width: '25%',
      data: {
        selectedFormDetails: this.selectedFormDetails,
      }
    });
    dialogRef.afterClosed().subscribe(result => {
      this.selectedSurvey(result);
    });
  }

  deleteSection(sectionId) {
    this.surveyFormService.deleteById(sectionId).subscribe(() => {
      this.toastr.success('Section deleted', 'Success');
      this.selectedSurvey(this.selectedFormDetails.id);
    }, (err) => {
      this.toastr.error(err, 'Error');
    });
  }

  deleteQuestion(questionId) {
    this.surveyFormService.deleteQuestionById(questionId).subscribe(() => {
      this.toastr.success('Question deleted');
      this.selectedSurvey(this.selectedFormDetails.id);
    }, (err) => {
      this.toastr.error(err, 'Error');
    });
  }

  editQuestionInSection() {
    this.editQuestion = !this.editQuestion;
  }

  linearScaleChanged(question) {
    this.linearScaleVlaues = 0;
    if (question.minRatingValue) {
      if (question.maxRatingValue) {
        for (let i = 0; i < ((question.maxRatingValue - question.minRatingValue) / question.interval) + 1; i++) {
          this.linearScaleVlaues = this.linearScaleVlaues + question.minRatingValue;
          question.options[this.linearScaleVlaues] = '';
        }
      }
    }
  }

  addnewQuestionToSectin(sectionId) {
    this.sectionsAndQuestions.push({
      'name': '',
      'type': '',
      'order': '',
      'required': '',
    });
  }

}
