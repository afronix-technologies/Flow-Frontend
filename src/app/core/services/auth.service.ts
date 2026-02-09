import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Observable } from 'rxjs';
import {
  AcceptInvitationDto,
  AuthResponseDto,
  BulkInviteDto,
  ChangePasswordDto,
  ForgotPasswordDto,
  InviteUserDto,
  LoginDto,
  Organization,
  RegisterDto,
  ResetPasswordDto,
  UpdateOrganizationDto,
  UpdateUserDto,
  User,
} from '@core/models/auth.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = environment.apiUrl;

  private readonly STORAGE_KEYS = {
    ACCESS_TOKEN: '__FLX_X_ATK__',
    REFRESH_TOKEN: '__FLX_X_RTK__',
    SESSION_ID: '__FLX_X_SID__',
    ORGANIZATION: '__FLX_X_ORG__',
    USER: '__FLX_X_USR__',
  };

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) {}

  private get storage(): Storage | null {
    if (isPlatformBrowser(this.platformId)) {
      return sessionStorage;
    }
    return null;
  }

  // =========================================================================
  // AUTHENTICATION
  // =========================================================================

  /**
   * Register a new user and organization.
   * @param dto Registration details
   */
  register(dto: RegisterDto): Observable<{ description: string }> {
    return this.http.post<{ description: string }>(`${this.apiUrl}/auth/register`, dto);
  }

  /**
   * Log in a user.
   * @param dto Login credentials
   */
  login(dto: LoginDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.apiUrl}/auth/login`, dto);
  }

  /**
   * Verify email with a token.
   * @param token Verification token
   */
  verifyEmail(token: string): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(
      `${this.apiUrl}/auth/verify-email`,
      {},
      { params: { token } },
    );
  }

  /**
   * Log out the current user and clear session storage.
   */
  logout(): Observable<void> {
    this.clearStorage();
    return this.http.post<void>(`${this.apiUrl}/auth/logout`, {});
  }

  /**
   * Save session metadata to storage.
   * @param response Authentication response
   */
  saveSession(response: AuthResponseDto): void {
    const storage = this.storage;
    if (storage) {
      storage.setItem(this.STORAGE_KEYS.ACCESS_TOKEN, response.accessToken);
      storage.setItem(this.STORAGE_KEYS.REFRESH_TOKEN, response.refreshToken || '');
      storage.setItem(this.STORAGE_KEYS.SESSION_ID, response.sessionId || '');
      storage.setItem(this.STORAGE_KEYS.ORGANIZATION, JSON.stringify(response.organization));
      storage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(response.user));
    }
  }

  /**
   * Clear all session metadata from storage.
   */
  clearStorage(): void {
    const storage = this.storage;
    if (storage) {
      Object.values(this.STORAGE_KEYS).forEach((key) => storage.removeItem(key));
    }
  }

  // =========================================================================
  // STORAGE ACCESS
  // =========================================================================

  getAccessToken(): string | null {
    return this.storage?.getItem(this.STORAGE_KEYS.ACCESS_TOKEN) || null;
  }

  getRefreshToken(): string | null {
    return this.storage?.getItem(this.STORAGE_KEYS.REFRESH_TOKEN) || null;
  }

  getSessionId(): string | null {
    return this.storage?.getItem(this.STORAGE_KEYS.SESSION_ID) || null;
  }

  getCurrentUser(): User | null {
    const user = this.storage?.getItem(this.STORAGE_KEYS.USER);
    return user ? JSON.parse(user) : null;
  }

  getCurrentOrganization(): Organization | null {
    const org = this.storage?.getItem(this.STORAGE_KEYS.ORGANIZATION);
    return org ? JSON.parse(org) : null;
  }

  /**
   * Request a password reset email.
   * @param dto Email address
   */
  forgotPassword(dto: ForgotPasswordDto): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/auth/forgot-password`, dto);
  }

  /**
   * Reset password using a token.
   * @param dto Token and new password
   */
  resetPassword(dto: ResetPasswordDto): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/auth/reset-password`, dto);
  }

  // =========================================================================
  // USER MANAGEMENT
  // =========================================================================

  /**
   * Get the current user's profile.
   */
  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/me`);
  }

  /**
   * Update the current user's profile.
   * @param dto Updated user details
   */
  updateProfile(dto: UpdateUserDto): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/users/me`, dto);
  }

  /**
   * Change the current user's password.
   * @param dto Current and new password
   */
  changePassword(dto: ChangePasswordDto): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/users/me/password`, dto);
  }

  /**
   * List organizations the user belongs to.
   */
  getOrganizations(): Observable<Organization[]> {
    return this.http.get<Organization[]>(`${this.apiUrl}/users/organizations`);
  }

  /**
   * Switch the active organization context.
   * @param organizationId ID of the organization to switch to
   */
  switchOrganization(organizationId: string): Observable<void> {
    // Assuming the API expects { organizationId: string } or similar body
    // The previous docs showed a POST to /users/switch-organization but no body schema details were deep-dived.
    // Usually switching orgs might return a refreshed token or user object, but docs said 201 Created.
    return this.http.post<void>(`${this.apiUrl}/users/switch-organization`, { organizationId });
  }

  // =========================================================================
  // INVITATIONS
  // =========================================================================

  /**
   * Invite a user to the organization.
   * @param dto Invitation details
   */
  inviteUser(dto: InviteUserDto): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/invitations`, dto);
  }

  /**
   * Bulk invite users to the organization.
   * @param dto Bulk invitation details
   */
  bulkInvite(dto: BulkInviteDto): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/invitations/bulk`, dto);
  }

  /**
   * Accept an invitation using a token.
   * @param dto Acceptance details
   */
  acceptInvitation(dto: AcceptInvitationDto): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/invitations/accept`, dto);
  }

  /**
   * Generate or refresh the organization join link.
   */
  generateJoinLink(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/invitations/link/generate`, {});
  }

  /**
   * Validate a join link.
   * @param token Join link token
   */
  validateJoinLink(token: string): Observable<void> {
    return this.http.get<void>(`${this.apiUrl}/invitations/link/${token}`);
  }

  /**
   * Join an organization via a link.
   * @param token Join link token
   */
  joinViaLink(token: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/invitations/link/${token}/join`, {});
  }

  // =========================================================================
  // ORGANIZATIONS
  // =========================================================================

  /**
   * Update the current organization details.
   * @param dto Update details
   */
  updateCurrentOrganization(dto: UpdateOrganizationDto): Observable<Organization> {
    return this.http.put<Organization>(`${this.apiUrl}/organizations/current`, dto);
  }
}
