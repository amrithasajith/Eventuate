import { TestBed } from '@angular/core/testing';

import { UsereventService } from './userevent.service';

describe('UsereventService', () => {
  let service: UsereventService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UsereventService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
