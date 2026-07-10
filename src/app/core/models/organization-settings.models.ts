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

// Shape of POST /files/upload on file-service — reused directly for logo
// uploads since settings-service has no dedicated logo endpoint.
export interface FileUploadResponse {
  success: boolean;
  files: {
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    path: string;
    url: string;
    uploadedAt: string;
    metadata?: unknown;
  }[];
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
  package?: string;
  tier?: string;
  enabled: boolean;
  enabledAt?: string | null;
}

// Shape of PATCH .../features/:featureKey — the backend returns a partial
// projection (no name/description), distinct from the full OrgFeature list item.
export interface ToggleFeatureResponse {
  key: string;
  enabled: boolean;
  enabledAt: string | null;
  enabledBy: string;
}

// Shape of GET .../organizations/:orgId/features — the backend wraps the
// array in an envelope rather than returning it bare.
export interface OrgFeaturesResponse {
  organization_id: string;
  features: OrgFeature[];
}
