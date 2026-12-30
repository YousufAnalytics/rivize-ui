const AGENCY_STORAGE_KEY = 'revise_agency_name';


export function slugifyAgencyName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'workspace';
}

export function formatSlugToTitle(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getAgencyName(): string {
  return localStorage.getItem(AGENCY_STORAGE_KEY) || '';
}

export function setAgencyName(name: string): void {
  localStorage.setItem(AGENCY_STORAGE_KEY, name.trim());
}

export function clearAgencyName(): void {
  localStorage.removeItem(AGENCY_STORAGE_KEY);
}