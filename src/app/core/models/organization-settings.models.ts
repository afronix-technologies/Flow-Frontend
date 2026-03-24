/**
 * General/company configuration response.
 */
export interface GeneralConfig {
  logoUrl?: string;
  legalName?: string;
  role?: string;
  industry?: string;
  companySize?: string;
}

/**
 * DTO for updating general/company configuration.
 */
export interface UpdateGeneralConfigDto {
  logoUrl?: string;
  legalName?: string;
  role?: string;
  industry?: string;
  companySize?: string;
}

/**
 * Contact information settings response.
 */
export interface ContactInfo {
  adminName?: string;
  supportEmail?: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  whatsappCountryCode?: string;
  whatsappNumber?: string;
}

/**
 * DTO for updating contact information.
 */
export interface UpdateContactInfoDto {
  adminName?: string;
  supportEmail?: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  whatsappCountryCode?: string;
  whatsappNumber?: string;
}

/**
 * Regional/locale settings response.
 */
export interface RegionalSettings {
  timezone?: string;
  baseCurrency?: string;
  dateFormat?: string;
  language?: string;
}

/**
 * DTO for updating regional/locale settings.
 */
export interface UpdateRegionalSettingsDto {
  timezone?: string;
  baseCurrency?: string;
  dateFormat?: string;
  language?: string;
}

/**
 * Response for logo upload.
 */
export interface UploadLogoResponse {
  logoUrl: string;
}

// ---------------------------------------------------------------------------
// Workspace
// ---------------------------------------------------------------------------

export interface WorkspacePackageConfig {
  key: string;
  name: string;
  description?: string;
}

export interface OrgWorkspace {
  packageKey: string;
  name?: string;
}

// ---------------------------------------------------------------------------
// Features
// ---------------------------------------------------------------------------

export interface OrgFeature {
  key: string;
  name: string;
  description?: string;
  enabled: boolean;
}
