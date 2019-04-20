import {Component, OnInit} from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { StaffService } from '../../_service/staff.service';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../../_service/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tests',
  templateUrl: './tests.component.html',
  styleUrls: ['./tests.scss'],
})
export class TestsComponent implements OnInit {
  userContext;
  schoolInfoId;

  constructor(private authenticationService: AuthenticationService,
              private router: Router) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
    }
  }
}
