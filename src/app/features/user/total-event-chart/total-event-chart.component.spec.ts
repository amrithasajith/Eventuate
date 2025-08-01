import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TotalEventChartComponent } from './total-event-chart.component';

describe('TotalEventChartComponent', () => {
  let component: TotalEventChartComponent;
  let fixture: ComponentFixture<TotalEventChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TotalEventChartComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TotalEventChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
