import { Injectable } from '@angular/core';

@Injectable()
export class GlobalConstantsService {
  getStudentInfoAdminRoles() {
    return [
      'STUDENT_MANAGER',
    ];
  }

  getAcademicsAdminRoles() {
    return [
      'ACADEMICS_MANAGER',
    ];
  }

  getHRManagementAdminRoles() {
    return [
      'HR_MANAGER',
    ];
  }

  getCurriculumSetupFullAccessRoles() {
    return [
      'CurriculumFullAccess',
    ];
  }

  getCurriculumSetupReadOnlyAccessRoles() {
    return [
      'CurriculumReadOnlyAccess',
      'InstituteFullAccess',
    ];
  }

  getInteractionAdminRoles() {
    return [
      'STUDENT_MANAGER',
      'HR_MANAGER',
    ];
  }
}
