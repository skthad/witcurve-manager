import { Injectable } from '@angular/core';

@Injectable()
export class GlobalConstantsService {
  getStudentInfoAdminRoles() {
    return [
      'STUDENT_MANAGER',
      'ROLE_ADMIN',
    ];
  }

  getCurriculumSetupAdminRoles() {
    return [
      'CURRICULUM_MANAGER',
      'ROLE_ADMIN',
    ];
  }

  getAcademicsAdminRoles() {
    return [
      'ACADEMICS_MANAGER',
      'ROLE_ADMIN',
    ];
  }

  getHRManagementAdminRoles() {
    return [
      'HR_MANAGER',
      'ROLE_ADMIN',
    ];
  }

  getCurriculumSetupWritePermissions() {
    return [
      'CURRICULUM_FULL_ACCESS'
    ]
  }
}
