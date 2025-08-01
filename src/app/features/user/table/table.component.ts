import { Component, OnDestroy, OnInit } from '@angular/core';
import { EventService } from '../../../core/services/event.service';
import { attendedEventData, eventData, ExtendedEventData, userData, userEventData } from '../../../../data-type';
import { AuthService } from '../../auth/auth.service';
import { UsereventService } from '../../../core/services/userevent.service';
import { AttendedeventService } from '../../../core/services/attendedevent.service';
import { combineLatest ,Subscription,interval,switchMap} from 'rxjs';
import { EventFilterService } from '../../../shared/services/event-filter.service';
import { EventSyncService } from '../../../shared/services/event-sync.service';
import { AdminSharedService } from '../../../shared/services/admin-shared.service';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [],
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss'
})
export class TableComponent implements OnInit ,OnDestroy  {
  
  eventList: ExtendedEventData[] = [];
  filteredEventList: ExtendedEventData[] = [];
  selectedType: string | null = null;
  selectedStatus: string | null = null;
  selectedFinalStatus: string | null = null;

  userEventDetails: { eventId: number; status: string }[] = [];
  private pollingSubscription!: Subscription

   constructor(private eventService : EventService,
              private authService : AuthService,
              private userEventService:UsereventService,
              private attendedService:AttendedeventService,
              private sharedEventFilterService : EventFilterService,
              private eventSyncService : EventSyncService,
              private adminSharedService : AdminSharedService
              ){}

   ngOnInit(): void {
    
   // filter subscriptions
    combineLatest([
    this.sharedEventFilterService.selectedType$,
    this.sharedEventFilterService.selectedStatus$,
    this.sharedEventFilterService.selectedFinalStatus$
  ]).subscribe(([type, status , finalStatus ]) => {
    this.selectedType = type;
    this.selectedStatus = status;
    this.selectedFinalStatus = finalStatus
    this.filterEvents();
  });

     // load initial data
     this.loadAllData()
      // sync between user ans admin
     this.eventSyncService.eventRefresh$.subscribe(()=>{
       this.loadAllData()
        })
        // polling for data refresh 
        this.pollingSubscription = interval(5000)
        .pipe(
          switchMap(()=> this.eventService.getEvents())
          
        )
        .subscribe(events =>{
          this.loadAllData()
          this.loadAttendedStatus()
          console.log('data refreshed from polling')
        })
        this.filterEvents()
        console.log('polled and updated events only')
      
   }

   ngOnDestroy(): void {
     if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
      console.log('Polling unsubscribed');
    }
   }
  // to show all the events and user status on the table 
  loadAllData() {
    const userId = this.authService.getCurrentUserId();

    this.eventService.getEvents().subscribe(events => {
      this.userEventService.getUserEvent().subscribe(userEvents => {
        const currentUserEvents = userEvents.filter(e => e.userId === userId);

        const mergedEvents = events.map(event => {
          const userEvent = currentUserEvents.find(ue => ue.eventId === Number(event.id));
          return {
            ...event,
            status: userEvent?.status as 'assigned' | 'pending' | 'registered' | undefined
          };
        });
        console.log(currentUserEvents)
        console.log('Merged Events:', mergedEvents);
        this.eventList = mergedEvents;
        this.loadAttendedStatus();
        this.filterEvents();
        
      });
    });
  }

   // modal for view event details 
   selectedEvent: any = null;
   openModal(event: any) {
    this.selectedEvent = event;
  }

  closeModal() {
    this.selectedEvent = null;
  }

  // function for registerto a event 
  registerForEvent(event:any){
    const userId = this.authService.getCurrentUserId();

    if (!userId) {
    console.error('User ID is null. Cannot register for event.');
    return;
  }
  const newUserEvent:userEventData = {
    userId: userId,
    eventId: Number(event.id),
    status: 'registered'
  };
  
  this.userEventService.postUserEvent(newUserEvent).subscribe({
    next: (res) => {
      console.log('Registered successfully:', res);
      this.loadAllData(); // refresh the list with updated status
      this.sharedEventFilterService.triggerRefresh() // to update immediately in chart
      this.adminSharedService.triggerAdminTableRefresh() // to refresh admin table and show user participation instantly
      // this.loadAllData()
    },
    error: (err) => {
      console.error('Error while registering:', err);
    }
  });
  }

  //function to mark event as attended 
   markEventAsAttended(event:any){
    const userId = this.authService.getCurrentUserId()

    if(!userId) return

    const newAttendedData ={
    // id: `${userId}-${event.id}`,
    userId:userId,
    eventId: Number( event.id),
    eventName: event.title,
    status: 'attended' as const,
    }
    //post call 
   this.attendedService.postAttendedEvent(newAttendedData).subscribe({
    next: (res) => {
      console.log('marked as event attended', res);
      this.loadAllData(); 
      this.sharedEventFilterService.triggerRefresh()
      this.adminSharedService.triggerAdminTableRefresh() // to refresh admin table and show user participation instantly
      // this.loadAllData()
    },
    error: (err) => {
      console.error('Error while marking as attended', err);
    }
    
      
   })
   
   }

   //function to markevent as completed 
   markEventAsCompleted(event: any) {
  const userId = this.authService.getCurrentUserId();

  if (!userId) return;

  const newCompletedData = {
    userId: userId,
    eventId: Number(event.id),
    eventName: event.title,
    status: 'completed' as const
  };

  this.attendedService.postAttendedEvent(newCompletedData).subscribe({
    next: (res) => {
      console.log('Event marked as completed:', res);
      this.loadAllData();
      this.sharedEventFilterService.triggerRefresh()
      this.adminSharedService.triggerAdminTableRefresh() // to refresh admin table and show user participation instantly
      // this.loadAllData()
    },
    error: (err) => {
      console.error('Error while marking as completed', err);
    }
  });
  this.loadAllData()
}
   //fuction to get attence status
   loadAttendedStatus() {
  const userId = this.authService.getCurrentUserId();

  this.attendedService.getAttendedEvent().subscribe(attendedEvents => {
    const currentUserAttended = attendedEvents.filter(e => e.userId === userId);

    // Group by eventId
    const groupedByEvent = new Map<number, attendedEventData[]>();
    currentUserAttended.forEach(event => {
      const group = groupedByEvent.get(event.eventId) || [];
      group.push(event);
      groupedByEvent.set(event.eventId, group);
    });

    const finalStatusList: attendedEventData[] = [];

    groupedByEvent.forEach(events => {
      const completed = events.find(e => e.status === 'completed');
      const attended = events.find(e => e.status === 'attended');

      if (completed) {
        finalStatusList.push(completed);

        // Delete attended if both exist
        if (attended) {
          this.attendedService.deleteAttendedEvent(attended.id!).subscribe({
            next: () => console.log(`Removed duplicate attended record for event ${attended.eventId}`),
            error: (err) => console.error('Delete error:', err)
          });
        }

      } else if (attended) {
        finalStatusList.push(attended);
      }
    });

    // Now merge with eventList
    this.eventList = this.eventList.map(event => {
      const final = finalStatusList.find(f => f.eventId === Number(event.id));
      return {
        ...event,
        finalStatus: final?.status
      };
    });
     
    console.log('Merged final event list with finalStatus:', this.eventList);
    this.filterEvents()
  });
}

 

   filterEvents() {
  this.filteredEventList = this.eventList.filter(e => {
    const matchesType = this.selectedType ? e.type === this.selectedType : true;
    const matchesStatus = this.selectedStatus ? e.status === this.selectedStatus : true;
    const matchesFinalStatus = this.selectedFinalStatus ? e.finalStatus === this.selectedFinalStatus : true;
    return matchesType && matchesStatus && matchesFinalStatus ;
  });

  console.log('Filtered events:', this.filteredEventList);
}






}

  




