import {Component, OnInit} from "@angular/core";
import {Router} from "@angular/router";
import {AuthenticationService} from "../../../_service/auth.service";

@Component({
  selector: 'app-create-periodic-tests',
  templateUrl: './create-periodic-tests.component.html',
  styleUrls: ['../periodic-tests.scss'],
})
export class CreatePeriodicTestsComponent implements OnInit {
  userContext: any;

  constructor(
    private router: Router,
    private authenticationService: AuthenticationService) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    }
  }

}
