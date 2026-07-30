import { Scholarship } from '../types';

/**
 * Returns a valid absolute external URL string.
 * Prepends 'https://' if the URL lacks 'http://' or 'https://'.
 */
export const formatExternalUrl = (rawUrl?: string): string => {
  if (!rawUrl || rawUrl.trim() === '' || rawUrl === '#') {
    return '#';
  }
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

/**
 * Extracts and formats the official website URL from a scholarship object.
 */
export const getScholarshipOfficialUrl = (scholarship: Scholarship): string => {
  const link = scholarship.official_link || scholarship.website;
  return formatExternalUrl(link);
};
