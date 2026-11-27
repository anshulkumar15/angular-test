import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService, INITIAL_USERS } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  username: string = '';
  password: string = '';
  errorMessage: string = '';
  returnUrl: string = '/home';
  demoUsers = INITIAL_USERS;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // If already logged in, redirect directly to home
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/home']);
    }

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/home';
  }

  onLogin(): void {
    this.errorMessage = '';

    if (!this.username.trim() || !this.password) {
      this.errorMessage = 'Please provide both username and password.';
      return;
    }

    const result = this.authService.login(this.username, this.password);

    if (!result.success) {
      this.errorMessage = result.message || 'Authentication failed. Please check credentials.';
    }
  }

  fillCredentials(user: { username: string; password?: string }): void {
    this.username = user.username;
    this.password = user.password || '';
    this.errorMessage = '';
  }
}
