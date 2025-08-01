import { Component, ElementRef, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import * as d3 from 'd3';
import { EventService } from '../../../core/services/event.service';
import { eventData } from '../../../../data-type';
import { EventFilterService } from '../../../shared/services/event-filter.service';
import { EventSyncService } from '../../../shared/services/event-sync.service';
@Component({
  selector: 'app-total-event-chart',
  standalone: true,
  imports: [],
  templateUrl: './total-event-chart.component.html',
  styleUrl: './total-event-chart.component.scss'
})
export class TotalEventChartComponent implements OnInit {
   @ViewChild('totalEvents',{static : true}) chartElement! : ElementRef
   @Input() enableFiltering: boolean = true;
   constructor(private eventService : EventService ,private sharedEventFilterService : EventFilterService , private eventSyncService :EventSyncService){}

   ngOnInit(): void {

  this.loadAndDrawChart();

    this.eventSyncService.eventRefresh$.subscribe(() => {
      this.loadAndDrawChart(); // 🔁 update chart on refresh trigger
    });

    this.sharedEventFilterService.selectedType$.subscribe(() => {
      this.loadAndDrawChart();
    });
  
   }
   loadAndDrawChart() {
    this.eventService.getEvents().subscribe(events => {
      const selectedType = this.sharedEventFilterService['selectedTypeSubject'].getValue();
      const filteredEvents = selectedType
        ? events.filter(e => e.type === selectedType)
        : events;

      const eventCounts = this.getEventTypeCounts(filteredEvents);
      d3.select(this.chartElement.nativeElement).selectAll('*').remove();
      this.drawCharts(eventCounts);
    });
  }

  getEventTypeCounts(events: eventData[]) {
    const counts: { [key: string]: number } = {};
    events.forEach(e => {
      counts[e.type] = (counts[e.type] || 0) + 1;
    });
    return Object.entries(counts).map(([type, count]) => ({ type, count }));
  }

   
   drawCharts(data:{type:string ; count : number}[]){
    const element = this.chartElement.nativeElement
    const width = 350 , height = 350 , radius = Math.min(width,height)/2
     
    // create svg 
    const svg = d3.select(element)
    .append('svg')
    .attr('width',width)
    .attr('height',height)
    .append('g')
    .attr('transform', `translate(${width / 2}, ${height / 2})`);
    // assign color to categories , calculate angle using pie , create arc and converthing to dougnut chart 
    const color = d3.scaleOrdinal(d3.schemeSet2)
    const pie = d3.pie<any>().value(d => d.count)
    const arc = d3.arc<any>().innerRadius(80).outerRadius(radius)
     
    const arcs = svg.selectAll('arc')
    .data(pie(data))
    .enter()
    .append('g')

    arcs.append('path')
      .attr('d', arc)
      .attr('fill', d => color(d.data.type))
      .on('click',(event , d)=>{
        this.sharedEventFilterService.selectedEventType(d.data.type)
      })
      .transition()
      .duration(3000)
      .attrTween('d', function(d) {
    const i = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
    return function(t) {
      return arc(i(t))!;
    };
    });

    arcs.append('text')
      .transition()
      .delay(3000)
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .text(d => d.data.type);



   }
  
}
