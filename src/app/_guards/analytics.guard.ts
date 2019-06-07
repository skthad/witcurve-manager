import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthenticationService } from '../_service/auth.service';
import { ToastrService } from 'ngx-toastr';
import { GlobalService } from '../_service/global.service';
import { GlobalConstantsService } from '../_service/global-constants.service';
import { AuthoritiesService } from '../_service/authorities.service';

@Injectable()
export class AnalyticsGuard implements CanActivate {
  constructor(
    private router: Router,
    private authenticationService: AuthenticationService,
    private toastr: ToastrService,
    private globalService: GlobalService,
    private globalConstantsService: GlobalConstantsService,
    private authoritiesService: AuthoritiesService,
  ) {
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const currentUser = this.authenticationService.getUserContext();
    if (currentUser) {
      // check if route is restricted by role
      //@TODO change based on analytics permissions
      if (!currentUser.currentUser ||
        !this.authoritiesService.isCurriculumSetupManager()) {
        this.toastr.error('No access for Analytics', 'Error', {closeButton: true});
        // role not authorised so redirect to home page
        this.router.navigate(['/']);
        return false;
      }

      // authorised so return true
      return true;
    }

    // not logged in so redirect to login page with the return url
    this.authenticationService.logout();
    return false;
  }
}
