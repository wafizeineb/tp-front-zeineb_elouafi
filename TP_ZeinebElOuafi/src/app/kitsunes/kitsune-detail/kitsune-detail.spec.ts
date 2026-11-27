import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KitsuneDetail } from './kitsune-detail';

describe('KitsuneDetail', () => {
  let component: KitsuneDetail;
  let fixture: ComponentFixture<KitsuneDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KitsuneDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(KitsuneDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
