import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { HeaderComponent } from "../../../shared/header/header.component";
import { SidebarComponent } from '../../../shared/sidebar/sidebar.component';
import { FooterComponent } from "../../../shared/footer/footer.component";
import { DoughnutChartComponent } from '../doughnut-chart/doughnut-chart.component';
import { BarChartComponent } from '../bar-chart/bar-chart.component';
import { AdminTableComponent } from "../admin-table/admin-table.component";
import { AdminSharedService } from '../../../shared/services/admin-shared.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [HeaderComponent,  FooterComponent, DoughnutChartComponent, BarChartComponent, AdminTableComponent],
  templateUrl: './admin-home.component.html',
  styleUrl: './admin-home.component.scss'
})
export class AdminHomeComponent {
  @ViewChild('chartWrapper') chartWrapper!: ElementRef;
  @ViewChild(AdminTableComponent) adminTable!: AdminTableComponent;


  constructor(private sharedService: AdminSharedService , private router : Router) {}

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent): void {
    const clickedTarget = event.target as HTMLElement;
    const clickedInside = this.chartWrapper?.nativeElement.contains(event.target);
    const paginationClicked = this.adminTable?.isPaginationClicked(clickedTarget);
    if (!clickedInside && !paginationClicked) {
      this.sharedService.updateStatusFilter(null); // Clear the filter
    }
  }
  goToManageEvents(){
    this.router.navigate(['/manage-event'])
  }
}
