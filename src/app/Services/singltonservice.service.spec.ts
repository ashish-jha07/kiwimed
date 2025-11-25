import { TestBed } from '@angular/core/testing';

import { SingltonserviceService } from './singltonservice.service';

describe('SingltonserviceService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: SingltonserviceService = TestBed.get(SingltonserviceService);
    expect(service).toBeTruthy();
  });
});
