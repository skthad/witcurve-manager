import {Component, OnInit} from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../_service/auth.service';

@Component({
  selector: 'app-assignment',
  templateUrl: './assignment.component.html',
  styleUrls: ['./assignment.scss'],
})
export class AssignmentComponent implements OnInit {
  userContext: any;

  constructor(private router: Router,
              private authenticationService: AuthenticationService) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    }
  }
}
