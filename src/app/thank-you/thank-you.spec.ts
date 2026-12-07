import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ThankYou } from './thank-you';

describe('ThankYou', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'thank-you', component: ThankYou }])],
    });
  });

  it('names the project the enquiry was for', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/thank-you?project=the-line');
    const el = harness.routeNativeElement!;
    expect(el.textContent).toContain('for The Line');
    expect(el.querySelector('a.btn.solid')?.textContent).toContain('Back to The Line');
  });

  it('greets by first name passed in navigation state', async () => {
    const harness = await RouterTestingHarness.create();
    await TestBed.inject(Router).navigate(['/thank-you'], { queryParams: { project: 'the-pointe' }, state: { name: 'Asha' } });
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('h1')?.textContent).toContain('Thank you, Asha.');
  });

  it('falls back to a generic message for an unknown project', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/thank-you?project=nope');
    const el = harness.routeNativeElement!;
    expect(el.querySelector('img.bg')).toBeNull();
    expect(el.querySelector('a.btn.solid')).toBeNull();
    expect(el.textContent).toContain('Explore all projects');
  });
});
