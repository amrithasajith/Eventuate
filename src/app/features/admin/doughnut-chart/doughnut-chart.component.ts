import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { UsereventService } from '../../../core/services/userevent.service';
import * as d3 from 'd3'
import { AttendedeventService } from '../../../core/services/attendedevent.service';
import { forkJoin } from 'rxjs';
import { AdminSharedService } from '../../../shared/services/admin-shared.service';

@Component({
  selector: 'app-doughnut-chart',
  standalone: true,
  imports: [],
  templateUrl: './doughnut-chart.component.html',
  styleUrl: './doughnut-chart.component.scss'
})
export class DoughnutChartComponent  implements OnInit{
    statuses: string[] = [];
    colorScale!: d3.ScaleOrdinal<string, string>;

    data = [
    { label: 'assigned', value: 10 },
    { label: 'pending', value: 5 },
    { label: 'registered', value: 7 },
    { label: 'attended', value: 12 },
    { label: 'completed', value: 9 }
  ];

  colors = d3.schemeSet2;

    @ViewChild("doughnutChart" ,{static :true})chartElement! : ElementRef
    @ViewChild('legendContainer', { static: true }) legendContainer!: ElementRef;

    constructor(private userEventService : UsereventService,
                private attendedEventService : AttendedeventService,
                private sharedService :AdminSharedService
    ){}

    ngOnInit(): void {
      forkJoin({
        userEvents : this.userEventService.getUserEvent(),
        attendedEvents :this.attendedEventService.getAttendedEvent()
      }).subscribe(({userEvents , attendedEvents})=>{
        const statusCount = {
          assigned:0,
          pending:0,
          registered:0,
          attended:0,
          completed:0
        }
        // count for userevent status 
        userEvents.forEach((ue)=>{
          if(statusCount[ue.status] !== undefined){
            statusCount[ue.status]++
          }
        })
        //count for attendedevent status 
        attendedEvents.forEach((ae)=>{
          if(statusCount[ae.status] !== undefined){
            statusCount[ae.status]++
          }
        })
        this.drawChart(statusCount)
      })
    }


    

    

  drawChart(statusCount: any) {
  const data = [
    { label: 'Assigned', value: statusCount.assigned },
    { label: 'Pending', value: statusCount.pending },
    { label: 'Registered', value: statusCount.registered },
    { label: 'Attended', value: statusCount.attended },
    { label: 'Completed', value: statusCount.completed }
  ];

  this.statuses = data.map(d => d.label);  // Now data is defined
  this.colorScale = d3.scaleOrdinal<string>()
    .domain(this.statuses)
    .range(d3.schemeSet2);

  const width = 350;
  const height = 350;
  const radius = Math.min(width, height) / 2;

  const container = d3.select(this.chartElement.nativeElement);
  container.selectAll('*').remove(); // Clear previous chart

  const svg = container
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .append('g')
    .attr('transform', `translate(${width / 2}, ${height / 2})`);

  const pie = d3.pie<any>().value(d => d.value);
  const path = d3.arc<any>().innerRadius(radius * 0.5).outerRadius(radius);

  const arcs = svg.selectAll('arc')
    .data(pie(data))
    .enter()
    .append('g');

  // Animated paths
  arcs.append('path')
    .attr('fill', d => this.colorScale(d.data.label) as string)
    .on('click',(event , d)=>{
      const clickedStatus = d.data.label.toLowerCase()
      this.sharedService.updateStatusFilter(clickedStatus)
    })
    .transition()
    .duration(3000)
    .attrTween('d', function (d) {
      const i = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
      return t => path(i(t))!;
    });

  // Labels after animation
  arcs.append('text')
    .transition()
    .delay(3000)
    .attr('transform', d => `translate(${path.centroid(d)})`)
    .attr('text-anchor', 'middle')
    .style('font-size', '12px')
    .text(d => d.data.value);

  // Clear and build legend
  this.legendContainer.nativeElement.innerHTML = '';

  this.statuses.forEach((status: string) => {
    const item = document.createElement('div');
    item.className = 'legend-item';

    const colorBox = document.createElement('div');
    colorBox.className = 'legend-color';
    colorBox.style.backgroundColor = this.colorScale(status);

    const label = document.createElement('span');
    label.textContent = status;

    item.appendChild(colorBox);
    item.appendChild(label);
    this.legendContainer.nativeElement.appendChild(item);
  });
}


}
