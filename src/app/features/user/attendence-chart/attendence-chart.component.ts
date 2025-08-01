import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import * as d3 from 'd3'
import { AttendedeventService } from '../../../core/services/attendedevent.service';
import { AuthService } from '../../auth/auth.service';
import { attendedEventData } from '../../../../data-type';
import { EventFilterService } from '../../../shared/services/event-filter.service';
@Component({
  selector: 'app-attendence-chart',
  standalone: true,
  imports: [],
  templateUrl: './attendence-chart.component.html',
  styleUrl: './attendence-chart.component.scss'
})
export class AttendenceChartComponent implements OnInit {
  @ViewChild('attendedChart',{static:true}) chartelement! :ElementRef

  constructor(private attendenceService:AttendedeventService , 
    private authService : AuthService ,
     private sharedEventFilterService : EventFilterService){}

  ngOnInit(): void {
    this.loadChartData()

    this.sharedEventFilterService.refreshTrigger$.subscribe(()=>{
      console.log('Chart refresh triggered');
       this.loadChartData();
    })
  }
  // to load data of the user logged in and data from the server of events assigned to the specific logged user 
  loadChartData(){
    const userId = this.authService.getCurrentUserId()

    this.attendenceService.getAttendedEvent().subscribe((events:attendedEventData[])=>{
      const userEvents = events.filter(e=> e.userId === userId)
      const grouped :{[eventName:string]:{attended:number ; completed : number}} = {}

      userEvents.forEach(e=>{
        if(!grouped[e.eventName]){
          grouped[e.eventName]={attended:0,completed:0}
        }
        if(e.status==='attended')grouped[e.eventName].attended++
        if(e.status==='completed')grouped[e.eventName].completed++
      })

      const chartData = Object.entries(grouped).map(([event,count])=>({
        event,
        attended:count.attended,
        completed:count.completed
      }))
      this.drawLineChart(chartData)
    })
  }
  //line chart 
  drawLineChart(data:{event:string ; attended:number; completed:number}[]){
    const element = this.chartelement.nativeElement
    const width = 400
    const height = 400

    d3.select(element)
    .selectAll('*')
    .remove()

    const svg = d3.select(element)
    .append('svg')
    .attr('width',width)
    .attr('height',height)

    const margin = {top:40,right:40,bottom:60,left:60}
    const chartWidth = width - margin.left - margin.right
    const chartHeight = height-margin.top - margin.bottom

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const x = d3.scalePoint()
      .domain(data.map(d => d.event))
      .range([0, chartWidth])
      .padding(0.5);

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => Math.max(d.attended, d.completed))!])
      .nice()
      .range([chartHeight, 0]);

    const lineAttended = d3.line<any>()
      .x(d => x(d.event)!)
      .y(d => y(d.attended));

    const lineCompleted = d3.line<any>()
      .x(d => x(d.event)!)
      .y(d => y(d.completed));

    // X Axis
    g.append('g')
      .attr('transform', `translate(0, ${chartHeight})`)
      .call(d3.axisBottom(x).tickFormat(()=>''));

    // Y Axis
    g.append('g')
      .call(d3.axisLeft(y));

const pathAttended = g.append('path')
  .datum(data)
  .attr('fill', 'none')
  .attr('stroke', '#66c2a5')
  .attr('stroke-width', 2)
  .attr('d', lineAttended);
  
  
const totalLengthAttended = pathAttended.node()!.getTotalLength();

pathAttended
  .attr('stroke-dasharray', totalLengthAttended + ' ' + totalLengthAttended)
  .attr('stroke-dashoffset', totalLengthAttended)
  .transition()
  .duration(3000)
  .ease(d3.easeLinear)
  .attr('stroke-dashoffset', 0);

// Line - Completed (Animated)
const pathCompleted = g.append('path')
  .datum(data)
  .attr('fill', 'none')
  .attr('stroke', '#fc8d62')
  .attr('stroke-width', 2)
  .attr('d', lineCompleted);

const totalLengthCompleted = pathCompleted.node()!.getTotalLength();

pathCompleted
  .attr('stroke-dasharray', totalLengthCompleted + ' ' + totalLengthCompleted)
  .attr('stroke-dashoffset', totalLengthCompleted)
  .transition()
  .duration(3000)
  .ease(d3.easeLinear)
  .attr('stroke-dashoffset', 0);


    
const legend = svg.append('g')
  .attr('transform', `translate(${width / 2 - 60}, 10)`); // adjust centering

// Attended (Green)
const attendedLegend = legend.append('g')
  .attr('transform', 'translate(0, 0)');

attendedLegend.append('circle')
  .attr('cx', 0)
  .attr('cy', 0)
  .attr('r', 5)
  .style('fill', '#66c2a5');

attendedLegend.append('text')
  .attr('x', 10)
  .attr('y', 4)
  .text('Attended')
  .style('font-size', '12px')
  .on('click',()=> this.sharedEventFilterService.setSelectedFinalStatus('attended'))
  .attr('alignment-baseline', 'middle');
  
// Completed (Orange) – to the right of Attended
const completedLegend = legend.append('g')
  .attr('transform', 'translate(80, 0)');

completedLegend.append('circle')
  .attr('cx', 0)
  .attr('cy', 0)
  .attr('r', 5)
  .style('fill', '#fc8d62');

completedLegend.append('text')
  .attr('x', 10)
  .attr('y', 4)
  .text('Completed')
  .style('font-size', '12px')
  .on('click',()=>this.sharedEventFilterService.setSelectedFinalStatus('completed'))
  .attr('alignment-baseline', 'middle');


  }

}
