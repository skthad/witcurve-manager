import { Injectable } from '@angular/core';
import { GlobalConstantsService } from './global-constants.service';
import { AuthenticationService } from './auth.service';
import { GlobalService } from './global.service';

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
    return (
      this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService.getStaffDirectoryFullAccessRoles()) ||
      this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService.getStaffDirectoryReadOnlyAccess()) ||
      this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService.getStaffAttendanceFullAccessRoles()) ||
      this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService.getStaffAttendanceReadOnlyAccess()) ||
      this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService.getStaffAllocationRoles()) ||
      this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService.getStaffPayrollAccessRoles())
    );
  }

  isStudentManager() {
    const currentUserPermissions = this.currentUser.permissions;
    return (
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getStudentDirectoryReadOnlyAccess()) ||
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getStudentDirectoryFullAccess())
    )
  }

  isStudentDirectoryFullAccess() {
    const currentUserPermissions = this.currentUser.permissions;
    return (
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getStudentDirectoryFullAccess())
    )
  }
  isAcademicManager() {
    if (this.globalService.haveCommonElements(this.currentUser.authorities, this.globalConstantsService
      .getAcademicsAdminRoles())) {
      return true;
    }

    return false;
  }

  isCurriculumSetupManager() {
    return (
      this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService.getCurriculumSetupFullAccessRoles() ||
        this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService.getCurriculumSetupReadOnlyAccessRoles()))
    );
  }

  hasCurriculumSetupFullAccess() {
    return this.globalService.haveCommonElements(this.currentUser.permissions,
      this.globalConstantsService.getCurriculumSetupFullAccessRoles());
  }

  isInteractionManager() {
    return (
        this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService.getStaffNotificationRoles() ||
        this.globalService.haveCommonElements(this.currentUser.permissions, this.globalConstantsService.getStudentNotificationRoles()))
    );
  }
}
