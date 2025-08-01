import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { UserHomeComponent } from './features/user/user-home/user-home.component';
import { AdminHomeComponent } from './features/admin/admin-home/admin-home.component';
import { authGuard } from './features/auth/auth.guard';
import { EventManagementComponent } from './features/admin/event-management/event-management.component';

export const routes: Routes = [
     { path: 'login', component: LoginComponent },
     {path:'user-home',component:UserHomeComponent,canActivate:[authGuard],data:{ role : 'user'}},
     {path:'admin-home',component:AdminHomeComponent,canActivate:[authGuard], data:{ role :'admin'}},
     {path:'manage-event', component:EventManagementComponent,canActivate:[authGuard],data:{role:'admin'}},
     { path: '', redirectTo: '/login', pathMatch: 'full' }
];
