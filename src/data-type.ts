export interface userData{
    name:string,
    email:string,
    password:string,
    role: 'user' | 'admin'
}
export interface eventData{
    id:number ,
    title:string,
    type:'Webinar' | 'Meetup' | 'Workshop',
    dueDate: string,
    status?: 'assigned' | 'pending' | 'registered';
    finalStatus?: 'attended' | 'completed';
}
export interface userEventData{
    id?: number ;
    userId: string ;
    eventId: number;
    status: 'assigned' | 'pending' | 'registered' | 'attended' | 'completed';
}
export interface attendedEventData{
    id?:string ,
    userId:string,
    eventId:number,
    eventName:string,
    status: 'attended' | 'completed'
}
export interface ExtendedEventData extends eventData {
  status?: 'assigned' | 'pending' | 'registered';
  finalStatus?: 'attended' | 'completed';
}


export type ValidStatus =  'attended' | 'completed';

export interface ChartDataEntry {
  registered: number;
  attended: number;
  completed: number;
  eventName: string;
}

