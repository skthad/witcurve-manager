import { Injectable } from '@angular/core';
import {GlobalConstantsService} from './global-constants.service';
import {AuthenticationService} from './auth.service';
import {GlobalService} from './global.service';

@Injectable()
export class AuthoritiesService {
  uc;
  currentUser;
  
  constructor(private globalConstantsService: GlobalConstantsService,
              private authenticationService: AuthenticationService,
              private globalService: GlobalService) {
    this.uc = authenticationService.getUserContext();
    this.currentUser = this.uc.currentUser;
  }

  isStudentManager() {
    if (this.globalService.haveCommonElements(this.currentUser.authorities, this.globalConstantsService
      .getStudentInfoAdminRoles())) {
      return true;
    }

    return false;
  }
}
