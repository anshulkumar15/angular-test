import { Injectable } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  UrlTree
} from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    // Check if user is authenticated
    if (!this.authService.isAuthenticated()) {
      // Not logged in -> redirect to login with query param
      return this.router.createUrlTree(['/login'], {
        queryParams: { returnUrl: state.url }
      });
    }

    const currentUser = this.authService.getCurrentUser();
    const expectedRole = route.data && route.data.expectedRole;

    // If route requires a specific role (e.g., 'admin' for /summary)
    if (expectedRole && currentUser?.role !== expectedRole) {
      // Role not allowed (e.g., member trying to access summary page)
      // Redirect to home page
      alert(`Access Denied: The "${state.url}" page is restricted to users with "${expectedRole}" role.`);
      return this.router.createUrlTree(['/home']);
    }

    return true;
  }
}
