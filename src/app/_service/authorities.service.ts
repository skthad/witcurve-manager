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
    if (this.uc) {
      this.currentUser = this.uc.currentUser;
    }
  }

  isHrManagementManager() {
    if (this.globalService.haveCommonElements(this.currentUser.authorities, this.globalConstantsService
      .getHRManagementAdminRoles())) {
      return true;
    }

    return false;
  }

  isStudentManager() {
    if (this.globalService.haveCommonElements(this.currentUser.authorities, this.globalConstantsService
      .getStudentInfoAdminRoles())) {
      return true;
    }

    return false;
  }

  isAcademicManager() {
    if (this.globalService.haveCommonElements(this.currentUser.authorities, this.globalConstantsService
      .getAcademicsAdminRoles())) {
      return true;
    }

    return false;
  }

  isCurriculumSetupManager() {
    return this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService
      .getCurriculumSetupFullAccessRoles() || this.globalService.haveCommonElements(this.currentUser.authorities, this.globalConstantsService
      .getCurriculumSetupReadOnlyAccessRoles()));
  }

  hasCurriculumSetupFullAccess() {
    return this.globalService.haveCommonElements(this.currentUser.permissions,
      this.globalConstantsService.getCurriculumSetupFullAccessRoles());
  }

  isInteractionManager() {
    if (this.globalService.haveCommonElements(this.currentUser.authorities, this.globalConstantsService
      .getInteractionAdminRoles())) {
      return true;
    }

    return false;
  }
}
