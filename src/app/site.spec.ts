import { projectForHost, siteOrigin } from './site';

describe('site', () => {
  it('tells the project sites from the main site by host', () => {
    expect(projectForHost('terminus-theline.keyonprop.com')).toBe('the-line');
    expect(projectForHost('terminus-thepointe.keyonprop.com')).toBe('the-pointe');
    expect(projectForHost('terminus-theline.localhost')).toBe('the-line');
    expect(projectForHost('terminus-group.keyonprop.com')).toBeUndefined();
    expect(projectForHost('the-line.keyonprop.com')).toBeUndefined();
    expect(projectForHost('localhost')).toBeUndefined();
    expect(projectForHost('main.d1abc.amplifyapp.com')).toBeUndefined();
  });

  it('links to production addresses, or to localhost during development', () => {
    const prod = { hostname: 'terminus-group.keyonprop.com', protocol: 'https:', port: '' };
    expect(siteOrigin('the-line', prod)).toBe('https://terminus-theline.keyonprop.com');
    expect(siteOrigin(undefined, { ...prod, hostname: 'terminus-thepointe.keyonprop.com' })).toBe(
      'https://terminus-group.keyonprop.com',
    );

    const dev = { hostname: 'terminus-theline.localhost', protocol: 'http:', port: '4200' };
    expect(siteOrigin('the-pointe', dev)).toBe('http://terminus-thepointe.localhost:4200');
    expect(siteOrigin(undefined, dev)).toBe('http://localhost:4200');
  });
});
