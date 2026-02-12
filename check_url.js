const environment = {
  production: false,
  appDomain: 'localhost:4201',
  apiUrl: 'https://staging.flow.afronix.com:8443/api/v1',
};

function buildOrganizationUrl(slug: string): string {
  const protocol = 'http:';
  const newHost = `${slug}.${environment.appDomain}`;
  return `${protocol}//${newHost}`;
}

console.log('Constructed URL:', buildOrganizationUrl('my-org'));
