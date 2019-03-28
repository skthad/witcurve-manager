import {Component, OnInit} from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { StaffService } from '../../_service/staff.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-tests',
  templateUrl: './tests.component.html',
  styleUrls: ['./tests.scss'],
})
export class TestsComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {
  }
}
