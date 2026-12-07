import { TestBed } from '@angular/core/testing';
import { LeadStore } from './lead-store';

describe('LeadStore', () => {
  let service: LeadStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LeadStore);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
