import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserEventChartComponent } from './user-event-chart.component';

describe('UserEventChartComponent', () => {
  let component: UserEventChartComponent;
  let fixture: ComponentFixture<UserEventChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserEventChartComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserEventChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
