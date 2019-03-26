import { Injectable } from '@angular/core';
import { GlobalConstantsService } from './global-constants.service';
import { AuthenticationService } from './auth.service';
import { GlobalService } from './global.service';

@Injectable()
export class AuthoritiesService {
  uc;
  currentUser;
  currentUserPermissions;

  constructor(private globalConstantsService: GlobalConstantsService,
    private authenticationService: AuthenticationService,
    private globalService: GlobalService) {
    this.uc = authenticationService.getUserContext();
    if (this.uc) {
      this.currentUser = this.uc.currentUser;
      this.currentUserPermissions = this.currentUser.permissions;
    }
  }

  isHrManagementManager() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffDirectoryFullAccessRoles()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffDirectoryReadOnlyAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffAttendanceFullAccessRoles()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffAttendanceReadOnlyAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffAllocationRoles()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffPayrollAccessRoles())
    );
  }

  isStudentManager() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentDirectoryReadOnlyAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentDirectoryFullAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentAttendanceFullAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentAttendanceReadOnlyAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentAllocationFullAccess())
    )
  }

  isStudentDirectoryFullAccess() {
    const currentUserPermissions = this.currentUserPermissions;
    return (
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getStudentDirectoryFullAccess())
    )
  }
  isAcademicManager() {
    const currentUserPermissions = this.currentUserPermissions;
    return (
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getExamReadOnlyAccess()) ||
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getExamFullAccess())
    )
  }
  isExamFullAccess() {
    const currentUserPermissions = this.currentUserPermissions;
    return (
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getExamFullAccess())
    )
  }

  isCurriculumSetupManager() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getCurriculumSetupFullAccessRoles() ||
        this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getCurriculumSetupReadOnlyAccessRoles()))
    );
  }

  hasCurriculumSetupFullAccess() {
    return this.globalService.haveCommonElements(this.currentUserPermissions,
      this.globalConstantsService.getCurriculumSetupFullAccessRoles());
  }

  isInteractionManager() {
    return (
        this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffNotificationRoles() ||
        this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentNotificationRoles()))
    );
  }
}
