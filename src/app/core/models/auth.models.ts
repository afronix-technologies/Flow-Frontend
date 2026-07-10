/**
 * Data Transfer Object for user registration.
 */
export interface RegisterDto {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  organizationName: string;
  slug: string;
}

/**
 * Data Transfer Object for user login.
 */
export interface LoginDto {
  email: string;
  password: string;
  organizationId?: string;
}

/**
 * Represents a token response after successful authentication.
 */
export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  sessionId: string;
  user: UserResponse;
  organization: OrganizationResponse;
}

/**
 * Simplified User response object from API
 */
export interface UserRolePermission {
  id: string;
  code: string;
  module: string;
  action: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserRole {
  id: string;
  name: string;
  displayName: string;
  description: string;
  isDefault: boolean;
  isSystemRole: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  permissions?: UserRolePermission[];
}

export interface UserResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string | UserRole;
}

/**
 * Simplified Organization response object from API
 */
export interface OrganizationResponse {
  id: string;
  name: string;
  slug: string;
  onboardingStep: string;
}

/**
 * Represents a User entity in the system.
 */
export interface User extends UserResponse {
  currentOrganizationId?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Represents an Organization entity.
 */
export interface Organization extends OrganizationResponse {
  ownerId: string;
  logoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Data Transfer Object for updating a user profile.
 */
export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
}

/**
 * Data Transfer Object for changing a password.
 */
export interface ChangePasswordDto {
  currentPassword?: string;
  newPassword?: string;
}

/**
 * Data Transfer Object for requesting a password reset.
 */
export interface ForgotPasswordDto {
  email: string;
  organizationId?: string;
}

/**
 * Data Transfer Object for resetting a password using a token.
 */
export interface ResetPasswordDto {
  token: string;
  newPassword: string;
}

/**
 * Data Transfer Object for inviting a user.
 */
export interface InviteUserDto {
  email: string;
  role: string; // e.g. 'ADMIN', 'MEMBER'
}

/**
 * Data Transfer Object for bulk user invitations.
 */
export interface BulkInviteDto {
  invitations: InviteUserDto[];
}

/**
 * Data Transfer Object for accepting an invitation.
 */
export interface AcceptInvitationDto {
  token: string;
  firstName: string;
  lastName: string;
  password: string;
}

/**
 * Response of validating a join link's token, before showing the join form.
 */
export interface JoinLinkInfo {
  organizationName: string;
  isValid: boolean;
}

/**
 * Data Transfer Object for joining an organization via a shareable link/token.
 */
export interface JoinViaLinkDto {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

/**
 * Data Transfer Object for updating an organization.
 */
export interface UpdateOrganizationDto {
  name?: string;
  industry?: string;
  companySize?: string;
  template?: string;
  onboardingStep?:
    | 'registered'
    | 'email_verified'
    | 'team_details'
    | 'template_selected'
    | 'completed';
}

/**
 * Data Transfer Object for manual email verification (TEST ONLY).
 */
export interface ManualVerifyDto {
  email: string;
}
