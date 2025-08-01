import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { eventData } from '../../../data-type';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private eventUrl='http://localhost:3000/events'
  constructor(private http:HttpClient) { }

  getEvents():Observable<eventData[]>{
    return this.http.get<eventData[]>(this.eventUrl)
  }

  // to post event by the admin 
  postEvents(data:eventData):Observable<eventData>{
    return this.http.post<eventData>(this.eventUrl,data)
  }
  // to delete event by id fropm admin dashboard
  deleteEvent(eventId:number){
    return this.http.delete(`${this.eventUrl}/${eventId}`)
  }
  // patch reqst for editing events 
  patchEvent(id:string|number,data:Partial<eventData>){
    return this.http.patch<eventData>(`${this.eventUrl}/${id}`,data)
  }
}
