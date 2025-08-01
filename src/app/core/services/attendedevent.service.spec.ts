import { TestBed } from '@angular/core/testing';

import { AttendedeventService } from './attendedevent.service';

describe('AttendedeventService', () => {
  let service: AttendedeventService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AttendedeventService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
