import { Injectable, PLATFORM_ID, inject } from '@angular/core';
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
  JoinLinkInfo,
  JoinViaLinkDto,
  LoginDto,
  ManualVerifyDto,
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

  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  // =========================================================================
  // COOKIE HELPERS (shared across subdomains)
  // =========================================================================

  /**
   * Set a cookie with the configured domain so it's shared across subdomains.
   */
  private setCookie(name: string, value: string, days = 7): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    let cookie = `${name}=${encodeURIComponent(value)};expires=${expires};path=/;SameSite=Lax`;
    // Only set domain for production — localhost doesn't support cross-subdomain cookies
    if (environment.production) {
      cookie += `;domain=${environment.cookieDomain}`;
    }
    document.cookie = cookie;
  }

  /**
   * Get a cookie value by name.
   */
  private getCookie(name: string): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
  }

  /**
   * Delete a cookie by name (set to expired).
   */
  private deleteCookie(name: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    let cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    if (environment.production) {
      cookie += `;domain=${environment.cookieDomain}`;
    }
    document.cookie = cookie;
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
   * Verify email with a code.
   * @param email User's email address
   * @param code Verification code
   */
  verifyEmail(email: string, code: string): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.apiUrl}/auth/verify-email`, { email, code });
  }

  /**
   * Manually verify a user email (TEST ONLY).
   * @param dto Manual verification details
   */
  manualVerifyEmail(dto: ManualVerifyDto): Observable<{ description: string }> {
    return this.http.post<{ description: string }>(`${this.apiUrl}/auth/test/verify-email`, dto);
  }

  /**
   * Log out the current user and clear session storage.
   */
  logout(): Observable<void> {
    this.clearStorage();
    return this.http.post<void>(`${this.apiUrl}/auth/logout`, {});
  }

  /**
   * Save session metadata to cookies (shared across subdomains).
   * @param response Authentication response
   */
  saveSession(response: AuthResponseDto): void {
    this.setCookie(this.STORAGE_KEYS.ACCESS_TOKEN, response.accessToken);
    this.setCookie(this.STORAGE_KEYS.REFRESH_TOKEN, response.refreshToken || '');
    this.setCookie(this.STORAGE_KEYS.SESSION_ID, response.sessionId || '');
    this.setCookie(this.STORAGE_KEYS.ORGANIZATION, JSON.stringify(response.organization));
    this.setCookie(this.STORAGE_KEYS.USER, JSON.stringify(response.user));
  }

  /**
   * Clear all session metadata from cookies.
   */
  clearStorage(): void {
    Object.values(this.STORAGE_KEYS).forEach((key) => this.deleteCookie(key));
  }

  // =========================================================================
  // STORAGE ACCESS
  // =========================================================================

  getAccessToken(): string | null {
    return this.getCookie(this.STORAGE_KEYS.ACCESS_TOKEN);
  }

  getRefreshToken(): string | null {
    return this.getCookie(this.STORAGE_KEYS.REFRESH_TOKEN);
  }

  getSessionId(): string | null {
    return this.getCookie(this.STORAGE_KEYS.SESSION_ID);
  }

  getCurrentUser(): User | null {
    const user = this.getCookie(this.STORAGE_KEYS.USER);
    return user ? JSON.parse(user) : null;
  }

  getCurrentOrganization(): Organization | null {
    const org = this.getCookie(this.STORAGE_KEYS.ORGANIZATION);
    return org ? JSON.parse(org) : null;
  }

  /**
   * Request a password reset email.
   * @param dto Email address
   */
  forgotPassword(dto: ForgotPasswordDto): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/auth/forgot-password`, dto);
  }

  /**
   * Reset password using a token.
   * @param dto Token and new password
   */
  resetPassword(dto: ResetPasswordDto): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/auth/reset-password`, dto);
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
   * Accept an invitation using a token. Returns a full auth session, since
   * the backend logs the new user in immediately on acceptance.
   * @param dto Acceptance details
   */
  acceptInvitation(dto: AcceptInvitationDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.apiUrl}/invitations/accept`, dto);
  }

  /**
   * Generate or refresh the organization join link.
   */
  generateJoinLink(): Observable<{ link: string; token: string }> {
    return this.http.post<{ link: string; token: string }>(`${this.apiUrl}/invitations/link/generate`, {});
  }

  /**
   * Validate a join link before showing the join form.
   * @param token Join link token
   */
  validateJoinLink(token: string): Observable<JoinLinkInfo> {
    return this.http.get<JoinLinkInfo>(`${this.apiUrl}/invitations/link/${token}`);
  }

  /**
   * Join an organization via a link. Returns a full auth session, since the
   * backend creates the user and logs them in immediately on joining.
   * @param token Join link token
   * @param dto Email, name, and password for the new account
   */
  joinViaLink(token: string, dto: JoinViaLinkDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.apiUrl}/invitations/link/${token}/join`, dto);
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

  // =========================================================================
  // SOCIAL OAUTH
  // =========================================================================

  /**
   * Get Google OAuth login URL.
   */
  googleLogin(): Observable<{ url: string }> {
    return this.http.get<{ url: string }>(`${this.apiUrl}/auth/google`);
  }

  /**
   * Google OAuth callback.
   */
  googleCallback(): Observable<void> {
    return this.http.get<void>(`${this.apiUrl}/auth/google/callback`);
  }

  /**
   * Initiate Microsoft OAuth login.
   */
  microsoftLogin(): Observable<{ url: string }> {
    return this.http.get<{ url: string }>(`${this.apiUrl}/auth/microsoft`);
  }

  /**
   * Microsoft OAuth callback.
   */
  microsoftCallback(): Observable<void> {
    return this.http.get<void>(`${this.apiUrl}/auth/microsoft/callback`);
  }
}
