import {Component, Input, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AccountsService} from '../../../_service/accounts.service';

@Component({
  selector: 'app-type-description-fee-structure',
  templateUrl: './type-description-fee-structure.component.html',
  styleUrls: ['../fee-structure.scss'],
})
export class TypeDescriptionFeeStructureComponent implements OnInit {
  @Input() userContext;
  @Input() schoolInfoId;

  constructor(private router: Router,
              private accountsService: AccountsService) {
  }

  ngOnInit() {
    this.accountsService.getFeeDetailsBySchoolInfo(this.schoolInfoId).subscribe((data) => {
      console.log(data);
    });
  }
}
