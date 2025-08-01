import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminSharedService {

     private statusFilterSubject = new BehaviorSubject<string  | null>(null)
     statusFilter$ = this.statusFilterSubject.asObservable()

     updateStatusFilter(status: string|null){
      this.statusFilterSubject.next(status)
      console.log('Status clicked:', status);
     }

     //trigger for refreshing admin table 
     private adminTableRefreshTrigger = new Subject<void>()
     adminTableRefresh$ = this.adminTableRefreshTrigger.asObservable()

     triggerAdminTableRefresh(){
      this.adminTableRefreshTrigger.next()
     }
}
