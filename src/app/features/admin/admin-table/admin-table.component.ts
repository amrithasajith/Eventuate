import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { UsereventService } from '../../../core/services/userevent.service';
import { AttendedeventService } from '../../../core/services/attendedevent.service';
import { EventService } from '../../../core/services/event.service';
import { AuthService } from '../../auth/auth.service';
import { forkJoin, Subscription, switchMap ,interval } from 'rxjs';
import { userData } from '../../../../data-type';
import { AdminSharedService } from '../../../shared/services/admin-shared.service';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { exportTableToCSV } from '../../../core/utils/export-utils';

@Component({
  selector: 'app-admin-table',
  standalone: true,
  imports: [],
  templateUrl: './admin-table.component.html',
  styleUrl: './admin-table.component.scss'
})
export class AdminTableComponent implements OnInit ,OnDestroy{
   @ViewChild('paginationWrapper') paginationWrapper!: ElementRef;

  public isPaginationClicked(target: EventTarget | null): boolean {
    return this.paginationWrapper?.nativeElement.contains(target);
  }
              mergedData: {
              userName: string;
              eventName: string;
              userStatus: string;
              finalStatus: string | null;
            }[] = [];
            filteredData: typeof this.mergedData = [];

            private pollingSubscription!: Subscription;
            


            // Pagination variables
              currentPage = 1;
              itemsPerPage = 5;
              currentFilter: string | null = null;

              

      constructor(private userEventService : UsereventService,
                  private attendedEventService : AttendedeventService,
                  private eventService : EventService,
                  private authService : AuthService,
                  private sharedService : AdminSharedService
      ){}

      ngOnInit(): void {
        this.loadAllData()
        this.sharedService.statusFilter$.subscribe((status) => {
        this.applyFilter(status);
        });

        this.sharedService.adminTableRefresh$.subscribe(()=>{
          this.loadAllData()
        })

        // polling for data refresh 
        this.pollingSubscription = interval(5000).subscribe(() => {
          this.loadAllData();
          console.log('Polled and refreshed admin table data');
        });

      
      }

      ngOnDestroy(): void {
        if (this.pollingSubscription) {
            this.pollingSubscription.unsubscribe();
            console.log('Admin polling stopped on destroy');
          }
      }

      loadAllData(){
        forkJoin({
          userEvents:this.userEventService.getUserEvent(),
          attendedEvents :this.attendedEventService.getAttendedEvent(),
          events : this.eventService.getEvents(),
          logins:this.authService.getAllUsers()
        }).subscribe({
          next:({userEvents , attendedEvents , events , logins})=>{
            this.mergedData = userEvents.map((userEvents:any)=>{
              const user = logins.find((u:any)=>u.id === userEvents.userId)
              const event = events.find((e: any) => e.id.toString() === userEvents.eventId.toString());
              const attended = attendedEvents.find(
              (ae: any) => ae.userId === userEvents.userId && ae.eventId === userEvents.eventId
               );
               return {
                  userName: user?.name || 'Unknown',
                  eventName: event?.title || 'Unknown',
                  userStatus: userEvents.status,
                  finalStatus: attended?.status || null
                };
            })
            // this.applyFilter()
            this.filteredData = [...this.mergedData];
            console.log(this.filteredData)
          },
            error: (error) => {
            console.error('Error loading data:', error);
            }
        })
      }
  
      // ✅ APPLIES FILTER BASED ON SHARED SERVICE
  applyFilter(filter: string | null) {
    if (filter) {
      this.filteredData = this.mergedData.filter(
        item =>
          item.userStatus.toLowerCase() === filter.toLowerCase() ||
          item.finalStatus?.toLowerCase() === filter.toLowerCase()
      );
    } else {
      this.filteredData = [...this.mergedData];
    }
    this.currentPage = 1;
  }

  // ✅ PAGINATION GETTER
  get totalPages(): number {
    return Math.ceil(this.filteredData.length / this.itemsPerPage);
  }

  get paginatedData() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredData.slice(start, end);
  }

  goToPage(page: number) {
    this.currentPage = page;
  }

  nextPage() {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

  previousPage() {
    if (this.currentPage > 1) this.currentPage--;
  }

  // to download the table ad pdf
  downloadPDF() {
  const element = document.getElementById('report-section');
  if (!element) return;

  html2canvas(element).then(canvas => {
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('report.pdf');
  });
}
downloadCSV() {
  exportTableToCSV(this.filteredData, 'report.csv');
}


      
}
