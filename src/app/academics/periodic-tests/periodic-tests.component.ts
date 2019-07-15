import {Component, OnInit} from "@angular/core";
import {Router} from "@angular/router";
import {AuthenticationService} from "../../_service/auth.service";

@Component({
  selector: 'app-periodic-tests',
  templateUrl: './periodic-tests.component.html',
  styleUrls: ['./periodic-tests.scss'],
})
export class PeriodicTestsComponent implements OnInit {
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
