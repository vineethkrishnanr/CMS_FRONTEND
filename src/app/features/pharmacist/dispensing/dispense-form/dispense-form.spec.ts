import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DispenseForm } from './dispense-form';

describe('DispenseForm', () => {
  let component: DispenseForm;
  let fixture: ComponentFixture<DispenseForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DispenseForm],
    }).compileComponents();

    fixture = TestBed.createComponent(DispenseForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
