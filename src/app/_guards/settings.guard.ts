import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import {AuthenticationService} from '../_service/auth.service';
import {ToastrService} from 'ngx-toastr';
import { GlobalService } from '../_service/global.service';
import { GlobalConstantsService } from '../_service/global-constants.service';
import { AuthoritiesService } from '../_service/authorities.service';

@Injectable()
export class SettingsGuard implements CanActivate {
  constructor(
    private router: Router,
    private authenticationService: AuthenticationService,
    private toastr: ToastrService,
    private globalService: GlobalService,
    private globalConstantsService: GlobalConstantsService,
    private authoritiesService: AuthoritiesService,
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const currentUser = this.authenticationService.getUserContext();
    if (currentUser) {
      // check if route is restricted by role
      if (!currentUser.currentUser ||
        !this.authoritiesService.isConfigManager()) {
        this.toastr.error('No Access for Settings', 'Error', { closeButton: true });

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

@Injectable()
export class InstiSettingsGuard implements CanActivate {
  constructor(
    private router: Router,
    private authenticationService: AuthenticationService,
    private toastr: ToastrService,
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const currentUser = this.authenticationService.getUserContext();
    if (currentUser) {
      // check if route is restricted by role
      if (!currentUser.currentUser ||
        currentUser.currentUser.type !== 'SUPER_USER') {
        this.toastr.error('No Access for Institute Settings', 'Error', { closeButton: true });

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

@Injectable()
export class SchoolSettingsGuard implements CanActivate {
  constructor(
    private router: Router,
    private authenticationService: AuthenticationService,
    private toastr: ToastrService,
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const currentUser = this.authenticationService.getUserContext();
    if (currentUser) {
      // check if route is restricted by role
      if (!currentUser.currentUser ||
        (currentUser.currentUser.type !== 'SUPER_USER' && currentUser.currentUser.type !== 'INSTITUTE_MANAGER')) {
        this.toastr.error('No Access for Institute Settings', 'Error', { closeButton: true });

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
