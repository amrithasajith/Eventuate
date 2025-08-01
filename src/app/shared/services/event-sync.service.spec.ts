import { TestBed } from '@angular/core/testing';

import { EventSyncService } from './event-sync.service';

describe('EventSyncService', () => {
  let service: EventSyncService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EventSyncService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
