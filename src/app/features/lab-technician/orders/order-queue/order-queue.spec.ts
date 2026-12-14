import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderQueue } from './order-queue';

describe('OrderQueue', () => {
  let component: OrderQueue;
  let fixture: ComponentFixture<OrderQueue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderQueue],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderQueue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
