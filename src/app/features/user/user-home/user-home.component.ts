import { AfterViewInit, Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { HeaderComponent } from "../../../shared/header/header.component";
import { SidebarComponent } from '../../../shared/sidebar/sidebar.component';
import { TotalEventChartComponent } from '../total-event-chart/total-event-chart.component';
import { UserEventChartComponent } from '../user-event-chart/user-event-chart.component';
import { FooterComponent } from "../../../shared/footer/footer.component";
import { AttendenceChartComponent } from '../attendence-chart/attendence-chart.component';
import { TableComponent } from '../table/table.component';
import { EventFilterService } from '../../../shared/services/event-filter.service';
import { EventSyncService } from '../../../shared/services/event-sync.service';
@Component({
  selector: 'app-user-home',
  standalone: true,
  imports: [HeaderComponent,  TotalEventChartComponent, UserEventChartComponent, FooterComponent,AttendenceChartComponent,TableComponent],
  templateUrl: './user-home.component.html',
  styleUrl: './user-home.component.scss'
})
export class UserHomeComponent implements OnInit , AfterViewInit{
      @ViewChild('dashboardWrapper') dashboardWrapper!: ElementRef;

      // ✅ Access child components
  @ViewChild(TableComponent) tableComponent!: TableComponent;
  @ViewChild(TotalEventChartComponent) totalChart!: TotalEventChartComponent;
  @ViewChild(UserEventChartComponent) userChart!: UserEventChartComponent;
  @ViewChild(AttendenceChartComponent) attendChart!: AttendenceChartComponent;


  constructor(private eventFilterService: EventFilterService ,private eventSyncService: EventSyncService) {}

  ngOnInit(): void {
    this.eventSyncService.eventRefresh$.subscribe(() => {
      this.refreshAll()
      console.log('ngoninit works')
    });
  }
  ngAfterViewInit(): void {
    this.eventSyncService.eventRefresh$.subscribe(()=>{
      this.refreshAll()
      console.log('afterviewinitworks')
    })
  }
  refreshAll() {
    // ✅ Refresh all components via their exposed methods
    this.tableComponent?.loadAllData?.();
    this.totalChart?.loadAndDrawChart?.();
    this.userChart?.refreshChart?.();
    this.attendChart?.loadChartData?.();
  }


   // to clear filters and show default table when clicked outside of the chart 
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.dashboardWrapper.nativeElement.contains(event.target)) {
      // This means user clicked outside the dashboard
      this.eventFilterService.clearAllFilters(); // emit the reset
    }
  }
}
