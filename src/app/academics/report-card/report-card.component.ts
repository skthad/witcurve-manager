import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../_service/auth.service';

@Component({
  selector: 'app-report-card',
  templateUrl: './report-card.component.html'
})
export class ReportCardComponent implements OnInit {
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
