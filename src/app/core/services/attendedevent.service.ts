import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { attendedEventData } from '../../../data-type';

@Injectable({
  providedIn: 'root'
})
export class AttendedeventService {
  private attendedEventUrl ='http://localhost:3000/attendedEvents'
  constructor(private http:HttpClient) { }

  getAttendedEvent():Observable<attendedEventData[]>{
    return this.http.get<attendedEventData[]>(this.attendedEventUrl)
  }
  postAttendedEvent(data:attendedEventData):Observable<attendedEventData[]>{
    return this.http.post<attendedEventData[]>(this.attendedEventUrl,data)
  }
  deleteAttendedEvent(id: string): Observable<any> {
  return this.http.delete(`${this.attendedEventUrl}/${id}`);
}
// to delete event by id fropm admin dashboard
deleteEvent(id:number){
    return this.http.delete(`${this.attendedEventUrl}/${id}`)
  }
}
