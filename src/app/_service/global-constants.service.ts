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

  /***HR Management roles***/
  getStaffDirectoryFullAccessRoles() {
    return [
      'StaffDirectoryFullAccess',
      'SuperAccess',
    ];
  }

  getStaffDirectoryReadOnlyAccess() {
    return [
      'StaffDirectoryReadOnlyAccess',
      'InstituteFullAccess',
    ];
  }

  getStaffAttendanceFullAccessRoles() {
    return [
      'StaffAttendanceFullAccess',
      'SuperAccess',
    ];
  }

  getStaffAttendanceReadOnlyAccess() {
    return [
      'StaffAttendanceReadOnlyAccess',
      'InstituteFullAccess',
    ];
  }

  getStaffAllocationRoles() {
    return [
      'StaffAllocationFullAccess',
      'SuperAccess',
    ];
  }

  getStaffPayrollAccessRoles() {
    return [
      'StaffPayrollFullAccess',
      'SuperAccess',
    ];
  }

  /***Curriculum setup roles***/
  getCurriculumSetupFullAccessRoles() {
    return [
      'CurriculumFullAccess',
      'SuperAccess',
    ];
  }

  getCurriculumSetupReadOnlyAccessRoles() {
    return [
      'CurriculumReadOnlyAccess',
      'InstituteFullAccess',
    ];
  }

  /***Interaction Module***/
  getStaffNotificationRoles() {
    return [
      'StaffNotificationFullAccess',
      'HR_MANAGER',
    ]
  }

  getStudentNotificationRoles() {
    return [
      'StudentNotificationFullAccess',
      'HR_MANAGER',
    ]
  }

  /***Student Module***/
  getStudentDirectoryFullAccess() {
    return [
      'StudentNotificationFullAccess',
      'SuperAccess',
    ]
  }

  getStudentDirectoryReadOnlyAccess() {
    return [
      'StudentDirectoryReadOnlyAccess',
      'InstituteFullAccess',
    ]
  }

  getStudentAttendanceFullAccess() {
    return [
      'StudentAttendanceFullAccess',
      'SuperAccess',
    ]
  }

  getStudentAttendanceReadOnlyAccess() {
    return [
      'StudentAttendanceReadOnlyAccess',
      'InstituteFullAccess',
    ]
  }

  getStudentAllocationFullAccess() {
    return [
      'StudentAllocationFullAccess',
      'SuperAccess',
    ]
  }

  getExamReadOnlyAccess() {
    return [
      'ExamReadOnlyAccess',
      'InstituteFullAccess',
    ]
  }

  getExamFullAccess() {
    return [
      'ResultEntryAccess',
      'ExamFullAccess',
      'SuperAccess',
    ]
  }

}
