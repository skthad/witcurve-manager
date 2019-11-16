import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../_service/auth.service';
import {MatStepper} from '@angular/material';

@Component({
  selector: 'app-fee-structure',
  templateUrl: './fee-structure.component.html',
  styleUrls: ['./fee-structure.scss'],
})
export class FeeStructureComponent implements OnInit {
  userContext: any;
  schoolInfoId;

  constructor(private router: Router,
              private authenticationService: AuthenticationService) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    }
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
  }

  stepperChanged($event, stepper: MatStepper) {
    if ($event.previouslySelectedIndex < $event.selectedIndex) {
      if ($event.selectedIndex === 1) {
      }
    }
  }
}
