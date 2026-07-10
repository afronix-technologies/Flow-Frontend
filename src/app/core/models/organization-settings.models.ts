export interface GeneralConfig {
  logoUrl?: string;
  legalName?: string;
  role?: string;
  industry?: string;
  companySize?: string;
  country?: string;
}

export interface UpdateGeneralConfigDto {
  logoUrl?: string;
  legalName?: string;
  role?: string;
  industry?: string;
  companySize?: string;
  country?: string;
}

export interface ContactInfo {
  adminName?: string;
  supportEmail?: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  whatsappCountryCode?: string;
  whatsappNumber?: string;
}

export interface UpdateContactInfoDto {
  adminName?: string;
  supportEmail?: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  whatsappCountryCode?: string;
  whatsappNumber?: string;
}

export interface RegionalSettings {
  timezone?: string;
  baseCurrency?: string;
  dateFormat?: string;
  language?: string;
}

export interface UpdateRegionalSettingsDto {
  timezone?: string;
  baseCurrency?: string;
  dateFormat?: string;
  language?: string;
}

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
