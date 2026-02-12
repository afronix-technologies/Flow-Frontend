import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class DomainService {
  private platformId = inject(PLATFORM_ID);

  /**
   * Returns the current window location if in browser, otherwise empty string.
   */
  get currentDomain(): string {
    if (isPlatformBrowser(this.platformId)) {
      return window.location.host;
    }
    return '';
  }

  /**
   * Checks if the current URL is already a subdomain.
   * Assumes that the main domain does not have a subdomain part (e.g. 'localhost:4200' or 'flow.afronix.com').
   * If the current host differs from the configured appDomain, it's likely a subdomain.
   */
  isSubdomain(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    // console.log('--- DEBUG DomainService ---');
    // console.log('Current Host:', window.location.host);
    // console.log('App Domain Config:', environment.appDomain);
    // console.log('Is different?', window.location.host !== environment.appDomain);
    return window.location.host !== environment.appDomain;
  }

  /**
   * Constructs the full URL for the organization.
   * @param slug The organization slug
   */
  buildOrganizationUrl(slug: string): string {
    const protocol = isPlatformBrowser(this.platformId) ? window.location.protocol : 'https:';

    // If we are already on a subdomain, we might want to replace it or handle it differently.
    // Ideally, we take the base appDomain and prepend the slug.

    // Handle localhost where subdomains are tricky without local DNS/hosts file
    // But assuming the user has set up *.localhost or similar:
    const newHost = `${slug}.${environment.appDomain}`;

    return `${protocol}//${newHost}`;
  }
}
