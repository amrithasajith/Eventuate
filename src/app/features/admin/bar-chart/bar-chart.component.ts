import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { UsereventService } from '../../../core/services/userevent.service';
import * as d3 from 'd3'
import { AttendedeventService } from '../../../core/services/attendedevent.service';
import { EventService } from '../../../core/services/event.service';
import { forkJoin } from 'rxjs';
import { attendedEventData, ChartDataEntry, eventData, userEventData ,ValidStatus } from '../../../../data-type';

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  imports: [],
  templateUrl: './bar-chart.component.html',
  styleUrl: './bar-chart.component.scss'
})
export class BarChartComponent implements OnInit {
   
  @ViewChild('barChart',{static:true}) chartElement! : ElementRef

  subgroups: ValidStatus[] = ['attended', 'completed']; // 🔥 Make it available to template
  color?: (status: ValidStatus) => string; 
  constructor(private userEventService :UsereventService,
              private attendedEventService : AttendedeventService,
              private eventService : EventService
  ){}
    // to trunacate 
    truncateText(text: string, limit: number = 15): string {
    return text.length > limit ? text.slice(0, limit) + '...' : text;
  }

  ngOnInit(): void {
     forkJoin([
      this.attendedEventService.getAttendedEvent(),
      this.eventService.getEvents()
     ]).subscribe(([attendedEvents , events])=>{
      const eventMap = new Map<number, string>();
      events.forEach(ev => eventMap.set(ev.id, ev.title));

      const chartDataMap = new Map<string, ChartDataEntry>();

      attendedEvents.forEach(ev => {
      const eventName = eventMap.get(ev.eventId)|| ` ${ev.eventName}`;
      if (!chartDataMap.has(eventName)) {
        chartDataMap.set(eventName, {
          eventName,
          attended: 0,
          completed: 0,
          registered: 0 // this is optional, you can remove if not using
        });
      }
      const entry = chartDataMap.get(eventName)!;
      if (ev.status === 'attended') entry.attended += 1;
      else if (ev.status === 'completed') entry.completed += 1;
    });
      const chartData = Array.from(chartDataMap.values());
      this.drawChart(chartData)
     })

    
  
  
}
     //chart 

     drawChart(chartData: ChartDataEntry[]) {
    const element = this.chartElement.nativeElement;
    element.innerHTML = ''; // Clear previous chart

    const margin = { top: 20, right: 30, bottom: 70, left: 50 };
    const barWidth = 80;
    const width = Math.max(chartData.length * barWidth, 700) - margin.left - margin.right; //Math.max(data.length * barWidth, this.chartElement.nativeElement.offsetWidth); //700 - margin.left - margin.right;//Math.max(800, chartData.length * 120);
    const height =350 - margin.top - margin.bottom; //400;

    const svg = d3.select(element)
      .append('svg')
      .attr('width', width + margin.left + margin.right )
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const subgroups: ValidStatus[] = ['attended', 'completed'];
    const groups = chartData.map(d => d.eventName);

    const x = d3.scaleBand()
      .domain(groups)
      .range([0, width])
      .padding(0.2);

    svg.append('g')
      .attr('transform', `translate(0, ${height})`)
      .call(d3.axisBottom(x))
      .selectAll<SVGTextElement, string>('text')
      .attr('transform', 'rotate(-45)')
      .style('text-anchor', 'end')
      .text((d:string) => this.truncateText(String(d)))
      .append('title')
      .text((d: string) => d);
      
      

    const maxY = d3.max(chartData, d => d.attended + d.completed) ?? 0;

    const y = d3.scaleLinear()
      .domain([0, maxY + 5])
      .range([height, 0]);

    svg.append('g')
      .call(d3.axisLeft(y));

    const color = d3.scaleOrdinal<ValidStatus,string>()
      .domain(subgroups )
      .range(d3.schemeSet2.slice(0,subgroups.length) as [string,string]);

    const stackedData = d3.stack<ChartDataEntry>()
      .keys(subgroups)
      (chartData);

    svg.append('g')
      .selectAll('g')
      .data(stackedData)
      .join('g')
      .attr('fill', d => color(d.key as ValidStatus))
      .selectAll('rect')
      .data(d => d)
      .join('rect')
      .attr('x', d => x(d.data.eventName)!)
      .attr('width', x.bandwidth())
      .attr('y', y(0)) // start from bottom
      .attr('height', 0) // start from 0 height
      .transition()
      .duration(3000) // 3 seconds
      .attr('y', d => y(d[1]))
      .attr('height', d => y(d[0]) - y(d[1]));

      
  }

}
