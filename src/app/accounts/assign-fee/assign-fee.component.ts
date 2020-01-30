import {Component, Input, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../_service/auth.service';
import {AccountsService} from '../../_service/accounts.service';

@Component({
  selector: 'app-assignFee',
  templateUrl: './assign-fee.component.html',
  styleUrls: ['./assign-fee.component.scss']
})

export class AssignFeeComponent implements OnInit {
  @Input() userContext;
  @Input() schoolInfoId;
  grade; // Selected Grade
  standardId; // Selected Section
  constructor(private router: Router,
              private authenticationService: AuthenticationService,
              private accountsService: AccountsService) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
    }
  }

  changeClass(event) {
    this.grade = event;
    this.standardId = null;
  }

  sectionChanged(ev) {
    this.standardId = null;
    this.standardId = ev;
    console.log(this.standardId);
  }
}
