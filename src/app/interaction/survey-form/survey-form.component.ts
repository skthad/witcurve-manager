import {Component, Input, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../_service/auth.service';
import {SurveyFormService} from '../../_service/survey-form.service';
import {ToastrService} from 'ngx-toastr';
import {EditSectionDialogComponent} from './edit-section-dialog/edit-section-dialog.component';
import {MatDialog} from '@angular/material/dialog';
import {CreateSectionComponent} from './create-section-dialog/create-section.component';
import {CreateQuestionDialogComponent} from './create-question-dialog/create-question-dialog.component';
import {EditQuestionDialogComponent} from './edit-question-dialog/edit-question-dialog.component';
import {DragDropModule, moveItemInArray} from '@angular/cdk/drag-drop';
import {forkJoin} from 'rxjs';

@Component({
  selector: 'app-survey-form',
  templateUrl: './survey-form.component.html',
  styleUrls: ['./survey-form.component.scss']
})
export class SurveyFormComponent implements OnInit {
  userContext;
  schoolInfoId;
  selectedCheckbox = 'ALL';
  listOfSurveyForms = [];
  displayFirstPage = true;
  displaySecondPage = false;
  isPublished = false;
  isClosed = false;
  displayThirdStep = false;
  displayEdit = false;
  isNewForm = false;
  standardsInSchool = [];

  selectedFormDetails = null;
  selectedFormType;
  selectedStandardIds = [];
  formName = null;
  formDescription = null;
  // keepSectionExpanded = false;
  formStatus = null;
  formType = null;
  sectionsAndQuestions = [];
  newQuestion = [];
  // editQuestion = false;
  linearScaleVlaues;
  selectedFormId;
  currentOrderNumber = 0;
  newSectionArray = []; // Used in drop function to update particular section values
  isTeachingStaff = false;
  sectionsIndex = 0;
  sectionsInForm = []; // Stores section Id and as key value
  showAnswerPage = false;
  questionsInSection = [];
  answersInSection = [];
  saveAnswer = [];
  idsOfAnsweredQuestions = [];
  numberOfSections;
  teacherFormSubmitted = false;
  numberOfOptionsForRating;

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

    this.surveyFormService.getStandardListBySchoolInfoId(this.schoolInfoId).subscribe(data => {
      this.standardsInSchool = data;
      this.getSurveyFormList();
    });
  }

  getSurveyFormList() {
    if (this.userContext.currentUser.type === 'TEACHING_STAFF') {
      this.isTeachingStaff = true;
      this.surveyFormService.getSurveyFormForStaff(this.userContext.currentUser.id).subscribe(data => {
        this.listOfSurveyForms = data;
        for (let i = 0; i < this.listOfSurveyForms.length; i++) {
          if (this.listOfSurveyForms[i].userIds.includes(this.userContext.currentUser.id)) {
            this.listOfSurveyForms[i].formStatus = 'SUBMITTED';
          } else {
            this.listOfSurveyForms[i].formStatus = 'NOT SUBMITTED';
          }
        }
      });
    } else {
      this.surveyFormService.getBySchoolInfoId(this.schoolInfoId).subscribe(data => {
        this.listOfSurveyForms = data;
        for (let i = 0; i < this.listOfSurveyForms.length; i++) {
          this.listOfSurveyForms[i].recipients = [];
          switch (this.listOfSurveyForms[i].type) {
            case 'ALL':
              this.listOfSurveyForms[i].recipients = ['All'];
              break;
            case 'STAFF':
              this.listOfSurveyForms[i].recipients = ['STAFF'];
              break;
            case 'PARENT':
              if (this.listOfSurveyForms[i].standardIds.length === 0) {
                this.listOfSurveyForms[i].recipients = ['PARENTS'];
              } else {
                for (let j = 0; j < this.listOfSurveyForms[i].standardIds.length; j++) {
                  for (let k = 0; k < this.standardsInSchool.length; k++) {
                    if (this.listOfSurveyForms[i].standardIds[j] === this.standardsInSchool[k].id) {
                      this.listOfSurveyForms[i].recipients[j] = this.standardsInSchool[k].grade + this.standardsInSchool[k].section;
                      // this.listOfSurveyForms[i].recipients.push(this.standardsInSchool[k].grade + this.standardsInSchool[k].section);
                    }
                  }
                }
              }
              break;
          }
        }
      });
    }
  }

  answeringSection(form) {
    this.sectionsInForm = [];
    this.sectionsIndex = 0;
    if (form.formStatus === 'SUBMITTED') {
      this.teacherFormSubmitted = true;
    } else {
      this.teacherFormSubmitted = false;
    }
    this.numberOfSections = form.sections.length - 1;
    for (let i = 0; i < form.sections.length; i++) {
      this.sectionsInForm.push({
        'id': form.sections[i].id,
        'name': form.sections[i].name,
        'description': form.description,
        'formId': form.id,
        'formName': form.name
      });
    }
    this.showAnswerPage = true;
    this.getQuestionsInSectionUsingId();
  }
  optionsChanged(ev, value, index) {
    if (ev.checked) {
      this.answersInSection[index].answers.push(value);
    }
    if (!ev.checked) {
      this.answersInSection[index].answers.splice(this.answersInSection[index].answers.indexOf(value), 1);
    }
  }

  getQuestionsInSectionUsingId() {
    if (this.sectionsInForm.length > this.sectionsIndex) {
      forkJoin(
          this.surveyFormService.getSurveyQuestionsBySectionId(this.sectionsInForm[this.sectionsIndex].id),
          this.surveyFormService.getSurveyAnswersBySectionIdandUserId(this.sectionsInForm[this.sectionsIndex].id,
              this.userContext.currentUser.id)
      ).subscribe(([r1, r2]) => {
        this.questionsInSection = r1;
        if (r2.length === 0) {
          this.answersArray(r2);
        } else {
          this.idsOfAnsweredQuestions = [];
          for (let i = 0; i < r2.length; i++) {
            this.idsOfAnsweredQuestions.push(r2[i].questionId);
          }
          this.answersInSection = [];
          for (let i = 0; i < this.questionsInSection.length; i++) {
            this.answersInSection.push({
              'questionId': this.questionsInSection[i].id,
              'answers': []
            });
            if (this.idsOfAnsweredQuestions.includes(this.answersInSection[i].questionId)) {
              for (let j = 0; j < r2.length; j++) {
                if (r2[j].questionId === this.answersInSection[i].questionId) {
                  this.answersInSection[i].answers = r2[j].answers;
                  this.answersInSection[i].id = r2[j].id;
                }
              }
            }
          }
        }
      });
    }

  }

  answersArray(r2) {
    this.answersInSection = [];
    for (let i = 0; i < this.questionsInSection.length; i++) {
      this.answersInSection.push({
        'questionId': this.questionsInSection[i].id,
        'answers': []
      });
    }
  }

  showAllForms() {
    this.showAnswerPage = false;
    this.sectionsIndex = 0;
  }

  previousSection() {
    if (this.sectionsIndex !== 0) {
      this.sectionsIndex--;
      this.getQuestionsInSectionUsingId();
    }
  }

  nextSection(ls?) {
    this.saveAnswer = [];
    for (let i = 0; i < this.answersInSection.length; i++) {
      if (this.answersInSection[i].answers.length !== 0) {
        this.saveAnswer.push(this.answersInSection[i]);
      }
    }

    if (this.teacherFormSubmitted === false) {
      this.surveyFormService.saveAnswer(this.userContext.currentUser.id, this.saveAnswer).subscribe(() => {
        // this.toastr.success('Answers saved', 'Success');
        if (ls === 'lastSection') {
          this.surveyFormService.createSubmissionRecord({'userId': this.userContext.currentUser.id,
            'formId': this.sectionsInForm[this.sectionsIndex].formId}).subscribe(() => {
            this.toastr.success('Form Submitted', 'Success');
            this.showAllForms();
          }, err => {
            this.toastr.error(err, 'Error');
          });
        } else {
          this.sectionsIndex++;
          this.getQuestionsInSectionUsingId();
        }
      }, err => {
        this.toastr.error(err, 'Error');
      });
    }

    if (this.teacherFormSubmitted === true) {
      if (ls === 'lastSection') {
        this.showAllForms();
      } else {
        this.sectionsIndex++;
        this.getQuestionsInSectionUsingId();
      }
    }

  }

  submitForm(form) {
    this.surveyFormService.createSubmissionRecord({'userId': this.userContext.currentUser.id, 'formId': form.id}).subscribe(() => {
      this.toastr.success('Form Submitted');
    }, err => {
      this.toastr.error(err, 'Error');
    });
  }

  goToFirstPage() {
    this.selectedFormDetails = null;
    this.selectedFormType = null;
    this.selectedStandardIds = [];
    this.formName = null;
    this.formDescription = null;
    this.formStatus = null;
    this.formType = null;
    this.getSurveyFormList();
    this.displaySecondPage = false;
    this.isNewForm = false;
    this.isPublished = false;
    this.isClosed = false;
    this.displayThirdStep = false;
    this.displayFirstPage = true;
  }

  cancelSurvey(selectedFormId) {
    if (!this.isNewForm) {
      this.selectedFormId(selectedFormId);
    } else {
      this.goToFirstPage();
    }
  }

  selectedSurvey(formId, formStatus?) {
    this.selectedFormId = formId;
    this.surveyFormService.getById(formId).subscribe(data => {
      this.displayFirstPage = false;
      this.isNewForm = false;
      this.displaySecondPage = true;
      this.isPublished = formStatus === 'PUBLISHED';
      this.isClosed = formStatus === 'CLOSED';
      this.selectedFormDetails = data;
      this.selectedFormType = this.selectedFormDetails.type;
      this.selectedStandardIds = this.selectedFormDetails.standardIds;
      if (this.selectedFormDetails.sections !== undefined && !this.isPublished) {
        this.surveyFormService.getQuestionsByFormId(formId).subscribe(r1 => {
          this.sectionsAndQuestions = r1;
          this.displayEdit = true;
        });
        this.displayThirdStep = true;
      }
    });
  }

  creatNewForm() {
    this.displayFirstPage = false;
    this.displaySecondPage = true;
    this.isPublished = false;
    this.isClosed = false;
    this.formName = null;
    this.formDescription = null;
    this.displayEdit = false;
    this.isNewForm = true;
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
    this.selectedFormId = null;
    this.sectionsAndQuestions = [];
  }

  onEditingFormName() {
    this.displayEdit = false;
  }

  onSavingFormTitleDesc() {
    if (this.selectedFormDetails.id) {
      this.surveyFormService.updateForm(this.selectedFormDetails).subscribe(() => {
        this.toastr.success('Updated', 'Success');
        this.displayThirdStep = true;
        this.displayEdit = true;
        this.isNewForm = false;
      }, (err) => {
        this.toastr.error(err);
      });
      return;
    }
    if ((this.selectedFormDetails.type === 'ALL')) {
      this.surveyFormService.createFormForAll(this.selectedFormDetails).subscribe(() => {
        this.toastr.success('New Form Created', 'Success');
        this.isNewForm = false;
      }, (err) => {
        this.toastr.error(err);
      });
      return;
    }
    if ((this.selectedFormDetails.type === 'STAFF')) {
      this.surveyFormService.createFormForStaff(this.selectedFormDetails).subscribe(() => {
        this.toastr.success('New Form Created', 'Success');
        this.isNewForm = false;
      }, (err) => {
        this.toastr.error(err);
      });
    }
    if (this.selectedFormDetails.type === 'PARENT' && this.selectedFormDetails.standardIds
      && this.selectedFormDetails.standardIds.length > 0) {
      this.surveyFormService.createFormforStandards(this.selectedFormDetails).subscribe(() => {
        this.toastr.success('New Form Created', 'Success');
        this.isNewForm = false;
      }, (err) => {
        this.toastr.error(err);
      });
      return;
    }
    if (this.selectedFormDetails.type === 'PARENT' && !this.selectedFormDetails.standardIds) {
      this.surveyFormService.createFormForAllParents(this.selectedFormDetails).subscribe(() => {
        this.toastr.success('New Form Created', 'Success');
        this.isNewForm = false;
      }, (err) => {
        this.toastr.error(err);
      });
      return;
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
      if (result) {
        this.selectedSurvey(result);
      }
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

  addNewQuestionToSection(sectionId) {
    const dialogRef = this.dialog.open(CreateQuestionDialogComponent, {
      width: '50%',
      data: {
        sectionId: sectionId,
      }
    });
    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.selectedSurvey(this.selectedFormId);
      }
    });
  }

  editQuestionInSection(sectionId, questionId) {
    // this.editQuestion = !this.editQuestion;
    const dialogRef = this.dialog.open(EditQuestionDialogComponent, {
      width: '50%',
      data: {
        sectionId: sectionId,
        questionId: questionId,
      }
    });
    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.selectedSurvey(this.selectedFormId);
      }
    });
  }

  getRatingValue(i) {
    if (this.answersInSection[i].answers && this.answersInSection[i].answers.length > 0) {
      return this.answersInSection[i].answers[0];
    } else {
      return 0;
    }
  }

  setRating($event, i) {
    this.answersInSection[i].answers = [$event];
  }

  drop(event, sectionId) {
    this.currentOrderNumber = 0;
    moveItemInArray(this.sectionsAndQuestions, event.previousIndex, event.currentIndex);
    for (let i = 0; i < this.sectionsAndQuestions.length; i++) {
      if (this.sectionsAndQuestions[i].sectionId === sectionId) {
        this.newSectionArray.push(this.sectionsAndQuestions[i]);
      }
    }
    for (let i = 0; i < this.sectionsAndQuestions.length; i++) {
        this.currentOrderNumber++;
        this.sectionsAndQuestions[i].order = this.currentOrderNumber;
    }
    this.surveyFormService.updateQuestion(sectionId, this.newSectionArray).subscribe(() => {
      this.toastr.success('Questions are aligned', 'Success');
      this.newSectionArray = [];
      this.selectedSurvey(this.selectedFormId);
    }, (err) => {
      this.toastr.error(err, 'Error');
    });
  }

  publishForm() {
    this.surveyFormService.updateSurveyFormStatus(this.selectedFormId, 'PUBLISHED').subscribe(() => {
      this.toastr.success('Form published', 'Success');
      this.surveyFormService.getBySchoolInfoId(this.schoolInfoId).subscribe(data => {
        this.listOfSurveyForms = data;
        this.displayFirstPage = true;
        this.displaySecondPage = false;
        this.displayThirdStep = false;
      });
    }, (err) => {
      this.toastr.error(err, 'Error');
    });
  }

  recipentChanged(option) {
    this.selectedStandardIds = [];
    const {type} = option;
    switch (type) {
      case 'staffs':
        this.selectedFormDetails.type = 'STAFF';
        break;
      case 'allStudents':
        this.selectedFormDetails.type = 'PARENT';
        break;
      case 'csFormatted':
        const {value} = option;
        value.map(obj => {
          if (obj.sections) {
            obj.sections.map(section => {
              if (section.isSelected) {
                this.selectedStandardIds.push(section.stdId);
              }
            });
          }
        });
        this.selectedFormDetails.standardIds = this.selectedStandardIds;
        break;
      case 'selectStudents':
        this.selectedFormDetails.type = 'PARENT';
        delete this.selectedFormDetails['standardIds'];
        break;
      default :
        this.selectedFormDetails.type = type.toUpperCase();
        break;
    }
  }
}

