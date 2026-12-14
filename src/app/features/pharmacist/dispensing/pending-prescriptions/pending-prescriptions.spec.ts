import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PendingPrescriptions } from './pending-prescriptions';

describe('PendingPrescriptions', () => {
  let component: PendingPrescriptions;
  let fixture: ComponentFixture<PendingPrescriptions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PendingPrescriptions],
    }).compileComponents();

    fixture = TestBed.createComponent(PendingPrescriptions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
