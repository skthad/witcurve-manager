import { Injectable } from '@angular/core';

@Injectable()
export class GlobalConstantsService {
  getStudentInfoAdminRoles() {
    return ['STUDENT_MANAGER'];
  }

  getAcademicsAdminRoles() {
    return ['ACADEMICS_MANAGER'];
  }

  getHRManagementAdminRoles() {
    return ['HR_MANAGER'];
  }

  getTeacherStaffRoles() {
    return ['TEACHING_STAFF'];
  }

  getSchoolBoardManagerRoles() {
    return ['SCHOOL_BOARD_MANAGER', 'SCHOOL_MANAGER', 'SUPER_USER'];
  }

  /***HR Management roles***/
  getStaffDirectoryFullAccessRoles() {
    return ['StaffDirectoryFullAccess', 'SuperAccess'];
  }

  getStaffDirectoryReadOnlyAccess() {
    return ['StaffDirectoryReadOnlyAccess', 'InstituteFullAccess'];
  }

  getStaffAttendanceFullAccessRoles() {
    return ['StaffAttendanceFullAccess', 'SuperAccess'];
  }

  getStaffAttendanceReadOnlyAccess() {
    return ['StaffAttendanceReadOnlyAccess', 'InstituteFullAccess'];
  }

  getStaffAllocationRoles() {
    return ['StaffAllocationFullAccess', 'SuperAccess'];
  }

  getStaffPayrollAccessRoles() {
    return ['StaffPayrollFullAccess', 'SuperAccess'];
  }

  /***Curriculum setup roles***/
  getCurriculumSetupFullAccessRoles() {
    return ['CurriculumFullAccess', 'SuperAccess'];
  }

  getCurriculumSetupReadOnlyAccessRoles() {
    return ['CurriculumReadOnlyAccess', 'InstituteFullAccess'];
  }

  /***Interaction Module***/
  getStaffNotificationFullAccess() {
    return ['StaffNotificationFullAccess'];
  }

  getStudentNotificationFullAccess() {
    return ['StudentNotificationFullAccess'];
  }

  getInteractionReadAccess() {
    return ['InstituteFullAccess'];
  }

  /***Student Module***/
  getStudentDirectoryFullAccess() {
    return ['StudentNotificationFullAccess', 'SuperAccess'];
  }

  getStudentDirectoryReadOnlyAccess() {
    return ['StudentDirectoryReadOnlyAccess', 'InstituteFullAccess'];
  }

  getStudentAttendanceFullAccess() {
    return ['StudentAttendanceFullAccess', 'SuperAccess'];
  }

  getStudentAttendanceReadOnlyAccess() {
    return ['StudentAttendanceReadOnlyAccess', 'InstituteFullAccess'];
  }

  getStudentAllocationFullAccess() {
    return ['StudentAllocationFullAccess', 'SuperAccess'];
  }

  getExamReadOnlyAccess() {
    return [
      'CourseReadOnlyAccess',
      'CurriculumReadOnlyAccess',
      'ResultEntryAccess',
      'InstituteFullAccess'
    ];
  }

  getExamFullAccess() {
    return ['CurriculumFullAccess', 'CourseFullAccess', 'ResultEntryAccess', 'SuperAccess'];
  }

  getConfigFullAccess() {
    return ['ConfigFullAccess'];
  }
}
