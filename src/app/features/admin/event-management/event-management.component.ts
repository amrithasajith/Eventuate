import { Component, OnInit } from '@angular/core';
import { TotalEventChartComponent } from "../../user/total-event-chart/total-event-chart.component";
import { EventService } from '../../../core/services/event.service';
import {  eventData } from '../../../../data-type';
import { FooterComponent } from "../../../shared/footer/footer.component";
import { HeaderComponent } from "../../../shared/header/header.component";
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsereventService } from '../../../core/services/userevent.service';
import { AttendedeventService } from '../../../core/services/attendedevent.service';
import { forkJoin } from 'rxjs';
import { EventSyncService } from '../../../shared/services/event-sync.service';
import { EventFilterService } from '../../../shared/services/event-filter.service';

@Component({
  selector: 'app-event-management',
  standalone: true,
  imports: [TotalEventChartComponent, FooterComponent, HeaderComponent,ReactiveFormsModule,FormsModule],
  templateUrl: './event-management.component.html',
  styleUrl: './event-management.component.scss'
})
export class EventManagementComponent implements OnInit {
       eventDetails:eventData[]=[]
       eventForm!: FormGroup
       latestId: number = 0; // to get latest id 
       editingEventId :number|null = null
      constructor(private eventService : EventService , 
                  private fb:FormBuilder,
                  private userEventService:UsereventService,
                  private attendedEventService:AttendedeventService,
                  private eventSyncService :EventSyncService,
                  private filterService : EventFilterService){}

      ngOnInit(): void {
        this.eventService.getEvents().subscribe((data)=>{
          this.eventDetails = data
          this.latestId = this.getLatestId()
          console.log(this.eventDetails)
        })

        this.eventForm = this.fb.group({
          id:['',Validators.required],
          title:['',Validators.required],
          type:['',Validators.required],
          dueDate:['',Validators.required]
        })
      }
    // function to post event
    postEvent(){
      if(this.eventForm.valid){
        // const newEvent = this.eventForm.value
        const newEvent = {
      ...this.eventForm.value,
      id: this.eventForm.value.id.toString() // force id to string
    };
        this.eventService.postEvents(newEvent).subscribe({
          next:(res) =>{
            alert('event posted successfully')
            console.log('Post Response:', res);
            this.eventDetails.push(res)
            this.latestId = this.getLatestId();
            this.eventForm.reset()

            this.eventSyncService.triggerEventsRefresh() // to refresh the charts and user tables 
            // notification for user
            this.filterService.sendNewEventNotification(res.title)
            this.filterService.triggerRefresh()

          },error: (err)=>{
            console.log('failed to post event',err)
          }
        })
      } else{
        alert('please fill out the form')
      }
    }

    // function to get latest id 
    getLatestId(): number {
    if (this.eventDetails.length === 0) return 0;
    return Math.max(...this.eventDetails.map((event) => +event.id));
  }

  //function to delete event 
  deleteEvent(eventId:number):void{
    //to filter and find deleting event related userevent and attended event 
    forkJoin({
      userEvents:this.userEventService.getUserEvent(),
      attendedEvents:this.attendedEventService.getAttendedEvent()
    }).subscribe(({userEvents,attendedEvents})=>{
      const userEventsDeletions = userEvents
      .filter(ue => +ue.eventId === +eventId)
      .map(ue =>this.userEventService.deleteEvent(ue.id!))

      const attendedEventDeletions = attendedEvents
      .filter(ae => +ae.eventId === +eventId)
      .map(ae => this.attendedEventService.deleteAttendedEvent(ae.id!));

      console.log('Deleting:', {
        eventId,
        userEventsToDelete: userEventsDeletions.length,
        attendedEventsToDelete: attendedEventDeletions.length
      });
      forkJoin([
      this.eventService.deleteEvent(eventId),
      ...userEventsDeletions,
      ...attendedEventDeletions
    ]).subscribe({
      next: () => {
        alert('Event and associated records deleted successfully');
        // Update local state (optional)
        this.eventDetails = this.eventDetails.filter(e => e.id !== eventId);
        this.latestId = this.getLatestId();

        this.eventSyncService.triggerEventsRefresh() // to sync 
      },
      error: (err) => {
        console.error('Failed to delete all items:', err);
      }
    });
    })
  }

  // patch reqst and function for editing existing event 
  enableEdit(eventId:number){
    this.editingEventId = eventId
  }
  cancelEdit(){
    this.editingEventId=null
  }
  updateEvent(updatedEvent : eventData):void{
    this.eventService.patchEvent(updatedEvent.id,updatedEvent).subscribe({
      next:(res)=>{
        const index = this.eventDetails.findIndex(e => e.id === updatedEvent.id)
        if(index !== -1){
          this.eventDetails[index]=res
        }
        this.editingEventId = null
        alert("Event updated successfully!")

        this.eventSyncService.triggerEventsRefresh() // to sync
      },
      error:(err)=>{
        console.error("failed to updateo event ",err)
      }
    })
  }

}
