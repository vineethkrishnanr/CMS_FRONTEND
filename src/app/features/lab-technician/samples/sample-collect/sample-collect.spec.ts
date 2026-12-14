import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SampleCollect } from './sample-collect';

describe('SampleCollect', () => {
  let component: SampleCollect;
  let fixture: ComponentFixture<SampleCollect>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SampleCollect],
    }).compileComponents();

    fixture = TestBed.createComponent(SampleCollect);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
