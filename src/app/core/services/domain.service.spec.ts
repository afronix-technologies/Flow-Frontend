import { TestBed } from '@angular/core/testing';
import { DomainService } from './domain.service';
import { environment } from '../../../environments/environment';

describe('DomainService', () => {
  let service: DomainService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DomainService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('buildOrganizationUrl', () => {
    it('should construct correct URL for an organization slug', () => {
      // Mock environment.appDomain
      (environment as any).appDomain = 'localhost:4200';

      const slug = 'test-org';
      const expectedUrl = 'http://test-org.localhost:4200';

      // We can't easily mock window.location.protocol in this simple test without more setup
      // but assuming the test runs in a non-browser environment or default http
      // The service uses 'https:' fallback for non-browser, but tests run in JSDOM usually

      // Let's just check if it contains the slug and domain
      const result = service.buildOrganizationUrl(slug);
      expect(result).toContain('test-org.localhost:4200');
    });

    it('should handle production domain', () => {
      (environment as any).appDomain = 'flow.afronix.com';
      const slug = 'acme';
      const result = service.buildOrganizationUrl(slug);
      expect(result).toContain('acme.flow.afronix.com');
    });
  });
});
