import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { userEventData } from '../../../data-type';

@Injectable({
  providedIn: 'root'
})
export class UsereventService {
  private userEventUrl ='http://localhost:3000/userEvents'
  constructor(private http : HttpClient) { }

  getUserEvent():Observable<userEventData[]>{
    return this.http.get<userEventData[]>(this.userEventUrl)
  }
  postUserEvent(data:userEventData):Observable<userEventData>{
    return this.http.post<userEventData>(this.userEventUrl,data)
  }
  // to delete event by id fropm admin dashboard
  deleteEvent(id:number){
    return this.http.delete(`${this.userEventUrl}/${id}`)
  }
}
