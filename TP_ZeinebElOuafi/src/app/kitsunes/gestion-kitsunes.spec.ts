import { TestBed } from '@angular/core/testing';
import { GestionKitsunes } from './gestion-kitsunes';

describe('GestionKitsunes', () => {
  let service: GestionKitsunes;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GestionKitsunes);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
