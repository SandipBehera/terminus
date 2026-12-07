import { TestBed } from '@angular/core/testing';
import { VisitorTracking } from './visitor-tracking';

describe('VisitorTracking', () => {
  let service: VisitorTracking;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VisitorTracking);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
