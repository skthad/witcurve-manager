import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthenticationService } from '../_service/auth.service';
import { ToastrService } from 'ngx-toastr';
import { AuthoritiesService } from '../_service/authorities.service';

@Injectable()
export class StudentInfoGuard implements CanActivate {
  constructor(
    private router: Router,
    private authenticationService: AuthenticationService,
    private toastr: ToastrService,
    private authoritiesService: AuthoritiesService,
  ) {
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const currentUser = this.authenticationService.getUserContext();
    if (currentUser) {
      // check if route is restricted by role
      if (!currentUser.currentUser ||
        !this.authoritiesService.isStudentManager()) {
        this.toastr.error('No access for Student Directory', 'Error', {closeButton: true});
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
export class StudentAddEditGuard implements CanActivate {
  constructor(
    private router: Router,
    private authenticationService: AuthenticationService,
    private toastr: ToastrService,
    private authoritiesService: AuthoritiesService,
  ) {
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const currentUser = this.authenticationService.getUserContext();
    if (currentUser) {
      // check if route is restricted by role
      if (!currentUser.currentUser ||
        !this.authoritiesService.canAddEditStudent()) {
        this.toastr.error('No access for Student Directory', 'Error', {closeButton: true});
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
