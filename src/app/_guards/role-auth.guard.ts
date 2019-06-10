import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import {AuthenticationService} from '../_service/auth.service';
import {ToastrService} from 'ngx-toastr';

@Injectable({ providedIn: 'root' })
export class RoleAuthGuard implements CanActivate {
  constructor(
    private router: Router,
    private authenticationService: AuthenticationService,
    private toastr: ToastrService,
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const currentUser = this.authenticationService.getUserContext();
    if (currentUser) {
      // check if route is restricted by role
      if (!currentUser.currentUser || currentUser.currentUser.authorities.indexOf('ROLE_ADMIN') === -1) {
        this.toastr.error('Admin Area', 'Error', { closeButton: true });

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
export class SchoolTeacherGuard implements CanActivate {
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
        (currentUser.currentUser.type !== 'TEACHING_STAFF')) {
        this.toastr.error('No access for School Settings', 'Error', { closeButton: true });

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
export class AdminAnyGuard implements CanActivate {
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
        (currentUser.currentUser.type !== 'SCHOOL_BOARD_MANAGER' && currentUser.currentUser.type !== 'SCHOOL_MANAGER' &&
          currentUser.currentUser.type !== 'INSTITUTE_MANAGER' && currentUser.currentUser.type !== 'SUPER_USER')) {
        this.toastr.error('Rights Reserved for Admin', 'Error', { closeButton: true });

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
