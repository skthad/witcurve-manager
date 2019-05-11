import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'src/app/_service/auth.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ExamService } from '../../_service/exam.service';
import * as moment from 'moment';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StandardService } from './../../_service/standard.service';
import { MessageService } from '../../_service/message.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { GlobalService } from '../../_service/global.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-exam',
  templateUrl: './exam.component.html',
  styles: [`
    .exam-container {
      max-width: 800px;
      margin: auto;
    }
  `]
})
export class ExamComponent implements OnInit {
  userContext: any;

  constructor(private router: Router,
              private authenticationService: AuthenticationService) {
  }

  examsData: Array<any> = [{}];
  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    }
  }
}
