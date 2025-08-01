import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import * as d3 from 'd3';
import { UsereventService } from '../../../core/services/userevent.service';
import { AuthService } from '../../auth/auth.service';
import { EventFilterService } from '../../../shared/services/event-filter.service';

@Component({
  selector: 'app-user-event-chart',
  standalone: true,
  imports: [],
  templateUrl: './user-event-chart.component.html',
  styleUrl: './user-event-chart.component.scss'
})
export class UserEventChartComponent implements OnInit{
  @ViewChild('userEvents',{static : true}) chartElement! : ElementRef

  constructor(private userEventService : UsereventService ,
               private authService : AuthService ,
               private sharedEventFilterService :EventFilterService

            ){}
  ngOnInit(): void {
    
    this.refreshChart()
    
    this.sharedEventFilterService.refreshTrigger$.subscribe(()=>{
      console.log("triggered the chart")
      this.refreshChart()
    })

  }
  // to re-render the chart 
   refreshChart() {
  const userId = this.authService.getCurrentUserId();

  this.userEventService.getUserEvent().subscribe(events => {
    const userEvents = events.filter(e => e.userId === userId);

    const statuscounts: { [key: string]: number } = {
      assigned: 0,
      pending: 0,
      registered: 0 
    };

    userEvents.forEach(e => {
      if (statuscounts[e.status] !== undefined) {
        statuscounts[e.status]++;
      }
      console.log("Filtered events for user 8313:", userEvents);
      console.log("Final status counts:", statuscounts);

    });

    const chartData = Object.entries(statuscounts).map(([status, count]) => ({ status, count }));
    this.drawChart(chartData);
  });
}

  // bar chart function
  drawChart(data: { status: string; count: number }[]) {
    const element = this.chartElement.nativeElement;
    const width = 400, height = 400;

    d3.select(element).selectAll('*').remove(); // clear previous

    const svg = d3.select(element)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const margin = { top: 40, right: 40, bottom: 60, left: 60 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
      .domain(data.map(d => d.status))
      .range([0, chartWidth])
      .padding(0.3);

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.count)!])
      .nice()
      .range([chartHeight, 0]);

    const color = d3.scaleOrdinal()
      .domain(['assigned', 'pending', 'registered'])
      .range(d3.schemeSet2); // match your doughnut

    // X Axis
    g.append('g')
      .attr('transform', `translate(0, ${chartHeight})`)
      .call(d3.axisBottom(x));

    // Y Axis
    g.append('g').call(d3.axisLeft(y).ticks(5));

    // Bars
    g.selectAll('.bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d.status)!)
      .attr('y',  chartHeight)
      .attr('width', x.bandwidth())
      .attr('height', 0)
      .attr('fill', d => color(d.status) as string)
      .on('click',(event,d)=>{
        this.sharedEventFilterService.selectedEventStatus(d.status)
      })
      .transition()
      .duration(3000)
      .ease(d3.easeBounceOut)
      .attr('y', d => y(d.count))
      .attr('height', d => chartHeight - y(d.count));
  }
  
}
