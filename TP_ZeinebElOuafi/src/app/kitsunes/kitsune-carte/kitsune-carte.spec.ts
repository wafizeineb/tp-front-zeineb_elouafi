import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KitsuneCarte } from './kitsune-carte';

describe('KitsuneCarte', () => {
  let component: KitsuneCarte;
  let fixture: ComponentFixture<KitsuneCarte>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KitsuneCarte],
    }).compileComponents();

    fixture = TestBed.createComponent(KitsuneCarte);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
