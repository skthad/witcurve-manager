import {Component, OnInit} from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { AuthenticationService } from '../../_service/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tests',
  templateUrl: './tests.component.html',
  styleUrls: ['./tests.scss'],
})
export class TestsComponent implements OnInit {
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
