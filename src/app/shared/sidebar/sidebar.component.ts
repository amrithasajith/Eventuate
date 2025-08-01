import { Component, OnInit } from '@angular/core';
import { EventFilterService } from '../services/event-filter.service';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit {
    notificationMsg: string = '';
    showNotification: boolean = false;

    constructor(private filterService: EventFilterService) {}
     ngOnInit(): void {
       this.filterService.newEventNotification$.subscribe(title =>{
        if(title){
          this.notificationMsg = `📢 New Event: ${title}`;
          this.showNotification = true;

          // Optional: Auto-hide after few seconds
          setTimeout(() => this.showNotification = false, 5000);
        }
       })
     }

}
