import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {FormBuilder, FormGroup, FormsModule ,ReactiveFormsModule, Validators } from '@angular/forms'
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { userData } from '../../../../data-type';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule,ReactiveFormsModule,CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  loginForm:FormGroup
  constructor(private fb:FormBuilder , private router : Router , private authService : AuthService){
    this.loginForm = this.fb.group({
      name :['',Validators.required],
      email :['',[Validators.required,Validators.email]],
      password :['',[Validators.required,Validators.minLength(8)]],
      role:['user',Validators.required]
    })
  }
    //loginsubmit function
  onSubmit(){
    if (this.loginForm.invalid) {
    console.log('Form is invalid');
    this.loginForm.markAllAsTouched();
    return;
  }
  const {email , password , role} = this.loginForm.value

  this.authService.validateUser(email,password,role).subscribe(user=>{
    if(user){
      this.authService.setRole(user.role)
      localStorage.setItem('currentUser', JSON.stringify(user));
      if (user.role === 'admin') {
        this.router.navigate(['/admin-home']);
      } else {
        this.router.navigate(['/user-home']);
      }
    }else {
      alert('Invalid email or password');
    }
  })
  
}
}