import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EventFilterService {
  private selectedTypeSubject = new BehaviorSubject<string|null>(null)
  selectedType$ = this.selectedTypeSubject.asObservable()
  
  private selectedStatusSubject = new BehaviorSubject<string | null>(null);
  selectedStatus$ = this.selectedStatusSubject.asObservable();

  private selectedFinalStatusSubject = new BehaviorSubject<string | null>(null);
  selectedFinalStatus$ = this.selectedFinalStatusSubject.asObservable();
  // service function to filter event by type
  selectedEventType(type : string | null){
    this.selectedTypeSubject.next(type)
  }
  // service function to filter event by status
  selectedEventStatus(status: string | null) {
    this.selectedStatusSubject.next(status);
  }
  // service function to filter event by attendence
  setSelectedFinalStatus(status: string | null) {
    this.selectedFinalStatusSubject.next(status);
  }
  

  // to clear all filters
  clearAllFilters() {
    this.selectedEventType(null);
    this.selectedEventStatus(null);
    this.setSelectedFinalStatus(null);
  }

  // subject to state sync between components ( when user register chart shows it immediately )

  private refreshTrigger = new Subject<void>()

  refreshTrigger$ = this.refreshTrigger.asObservable()

  triggerRefresh(){
    this.refreshTrigger.next()
  }

  // 🔁 event-notification subject
    private newEventNotification = new BehaviorSubject<string | null>(null);
    newEventNotification$ = this.newEventNotification.asObservable();

    sendNewEventNotification(eventTitle: string) {
      this.newEventNotification.next(eventTitle);
    }

}
