import { Component, OnInit } from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-mark-holidays',
  templateUrl: './mark-holidays.component.html',
  styleUrls: ['./mark-holidays.component.scss']
})
export class MarkHolidaysComponent implements OnInit {
  holidayList;
  schoolInfoId;
  uc;
  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService, ) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.holidayList = this.uc.holidayList;
    }
  }

  choosedDate(ev) {
    console.log(ev);
  }

}
