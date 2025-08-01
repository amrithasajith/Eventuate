import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EventSyncService {

  private eventRefreshSubject = new BehaviorSubject<void>(undefined)
  eventRefresh$ = this.eventRefreshSubject.asObservable()

  triggerEventsRefresh(){
    this.eventRefreshSubject.next()
  }
  // resetRefreshTrigger(){
  //   this.eventRefreshSubject.next(false)
  // }
}
