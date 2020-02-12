import {Component, Input, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../_service/auth.service';
import {SurveyFormService} from '../../_service/surveyForm.service';

@Component({
  selector: 'app-survey-form',
  templateUrl: './surveyform.component.html',
  styleUrls: ['./surveyform.component.scss']
})

export class SurveyFormComponent implements OnInit {
  @Input() userContext;
  @Input() schoolInfoId;
  constructor(private router: Router,
              private authenticationService: AuthenticationService,
              private surveyFormService: SurveyFormService) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
    }
    this.surveyFormService.getBySchoolInfoId(this.schoolInfoId).subscribe(data => {
      console.log(data);
      console.log(this.userContext);
      console.log(this.schoolInfoId);
    });
  }
}
