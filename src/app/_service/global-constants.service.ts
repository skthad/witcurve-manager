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

  getCurriculumSetupAdminRoles() {
    return [
      'CURRICULUM_MANAGER',
    ];
  }

  getCurriculumSetupWritePermissions() {
    return [
      'CURRICULUM_FULL_ACCESS'
    ]
  }

  getInteractionAdminRoles() {
    return [
      'STUDENT_MANAGER',
      'HR_MANAGER',
    ];
  }

  getCurriculumSetupWritePermissions() {
    return [
      'CURRICULUM_FULL_ACCESS'
    ]
  }
}
