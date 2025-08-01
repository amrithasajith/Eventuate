import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { userData } from '../../../data-type';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userRole: 'user' | 'admin' | null = null;

  constructor(private http : HttpClient) { }
  // to store Role of the loginned user in local storage 
  setRole(role: 'user' | 'admin') {
    this.userRole = role;
    localStorage.setItem('role', role);
  }
  //return the role of the logged in user for Authguard 
  getRole(): 'user'|'admin'| null{
    return this.userRole || (localStorage.getItem('role') as 'user' | 'admin' | null)
  }
  isLoggedIn():boolean{
    return this.getRole() !== null // return if its admin or user 
  }
  

  // function for validate the logged user 

  validateUser(email: string, password: string , role:string): Observable<userData | null> {
  return this.http.get<userData[]>('http://localhost:3000/logins').pipe(
    map(users => {
      const matchedUser = users.find(
        user => user.email === email && user.password === password && user.role === role
      );
      return matchedUser || null;
    })
  );
}
  // function for get user to pass to the user event overviewchart
  getCurrentUserId(): string | null {
  const user = localStorage.getItem('currentUser');
  return user ? JSON.parse(user).id : null;
}
 getAllUsers():Observable<userData[]>{
  return this.http.get<userData[]>('http://localhost:3000/logins')
 }

}
