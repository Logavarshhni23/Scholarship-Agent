import { StudentProfile } from '../types';

/**
 * Checks whether the student has completed essential student details in their profile.
 * Requires non-empty full_name, college, degree, branch, and positive CGPA or percentage.
 */
export const hasStudentDetails = (profile: StudentProfile | null | undefined): boolean => {
  if (!profile) return false;

  const fullName = profile.full_name?.trim() || '';
  const college = profile.college?.trim() || '';
  const degree = profile.degree?.trim() || '';
  const branch = profile.branch?.trim() || '';
  const cgpa = profile.cgpa ?? 0;
  const percentage = profile.academic_percentage ?? 0;

  return Boolean(
    fullName.length > 0 &&
    college.length > 0 &&
    degree.length > 0 &&
    branch.length > 0 &&
    (cgpa > 0 || percentage > 0)
  );
};
