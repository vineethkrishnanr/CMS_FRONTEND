import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DispensationHistory } from './dispensation-history';

describe('DispensationHistory', () => {
  let component: DispensationHistory;
  let fixture: ComponentFixture<DispensationHistory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DispensationHistory],
    }).compileComponents();

    fixture = TestBed.createComponent(DispensationHistory);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
