import {Component, OnInit} from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';

@Component({
  selector: 'app-report-card',
  templateUrl: './report-card.component.html',
  styleUrls: ['./report-card.scss']
})
export class ReportCardComponent implements OnInit {
  userContext: any;

  constructor(private authenticationService: AuthenticationService,
              private router: Router) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    }
  }
}
