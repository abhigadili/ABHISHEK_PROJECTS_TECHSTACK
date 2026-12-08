import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { catchError, tap, filter, take } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import jwt_decode from 'jwt-decode';
// import { BehaviorSubject, catchError, filter, Observable, take, tap, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  private refreshingToken = false;
  private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private refreshTokenInProgress = false;

  constructor(private http: HttpClient) { }

  /**
   * Check if OKTA is enabled
   */
  private isOktaEnabled(): boolean {
    return sessionStorage.getItem('oktaEnabled') === 'true';
  }

  /**
   * Get the access token from sessionStorage
   */
  getAccessToken(): string {
    return sessionStorage.getItem('token');
  }

  /**
   * Get the refresh token from sessionStorage
   */
  getRefreshToken(): string {
    return sessionStorage.getItem('refreshToken');
  }

  /**
   * Check if the token is expired or about to expire
   */

  isTokenExpired(): boolean {
    // Only check token expiration if OKTA is enabled
    if (!this.isOktaEnabled()) {
      return false;
    }

    const token = this.getAccessToken();

    if (!token) {
      return true;
    }
    var tokenExpirationBuffer = Number(sessionStorage.getItem('tokenExpirationBuffer')) || 120; // Buffer before actual token expiration
    try {
      const decoded: any = jwt_decode(token);
      const tokenExpirationTime = decoded.exp * 1000; // Convert to milliseconds
      const currentTime = Date.now();

      if (tokenExpirationTime < currentTime) {
        return true; // Token has already expired
      }
      // Check if the token will expire in the next tokenExpirationBuffer seconds
      return tokenExpirationTime < (currentTime + tokenExpirationBuffer * 1000);
    } catch (error) {
      return true;
    } 
  }

  refreshToken(): Observable<any> {
    // Only attempt to refresh token if OKTA is enabled
    if (!this.isOktaEnabled()) {
      return throwError(() => 'Token refresh not supported when OKTA is disabled');
    } 
    if (this.refreshingToken) {
      return throwError(() => 'Token refresh already in progress');
    }
    // this.refreshingToken = true;
    if (this.refreshTokenInProgress) {
      return this.refreshTokenSubject.pipe(
        filter(result => result !=null),
        take(1),
        catchError(error => {
          // Pass through the error from the original refresh attempt
          return throwError(() => error);
        })
      )
    }
    this.refreshTokenInProgress = true;
    // Reset the subject for new subscribers
    this.refreshTokenSubject.next(null);

    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      this.refreshTokenInProgress = false;
      this.refreshTokenSubject.next(null);
      return throwError(() => 'No refresh token available');
    }

    console.log(`Calling refresh token ${environment.REST_URL}/refresh-token`);

    return this.http.post<any>(`${environment.REST_URL}/refresh-token`, { refreshToken: refreshToken })
    .pipe(
      tap(response => {
        this.saveTokens(response);
        this.refreshTokenInProgress = false;
        this.refreshTokenSubject.next(response); 
      }),
      catchError(error => {
        this.refreshingToken = false;
        this.refreshTokenInProgress = false;
        this.refreshTokenSubject.next(null);
        return throwError(() => error);
      })
    )
  }

   /**
   * Save tokens to storage
   */
  saveTokens(response: any): void {
    const tokenTypeForCrud = sessionStorage.getItem('tokenTypeForCrud') || 'access_token';
    // Set the main 'token' based on configuration
    if (tokenTypeForCrud === 'access_token') {
      if (response.access_token) {
        sessionStorage.setItem('token', response.access_token);
      }
    } else {
      if (response.id_token) {
        sessionStorage.setItem('token', response.id_token);
      }
    }

    if (response.access_token) {
      sessionStorage.setItem('accessToken', response.access_token);
    }

    if (response.id_token) {
      sessionStorage.setItem('idtoken', response.id_token);
    }

    if (response.refresh_token) {
      sessionStorage.setItem('refreshToken', response.refresh_token);
    }
  }

   /**
   * Clear all tokens from storage
   */

   clearTokens(): void {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('idtoken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('accessToken');

    // Clear additional authentication-related items
    sessionStorage.removeItem('RCX_username');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('org');
    sessionStorage.removeItem('userLimits');
    
    // Ensure OKTA flag is cleared to prevent auto-refresh attempts
    sessionStorage.removeItem('oktaEnabled');
    
    // Clear any other potential auth data
    localStorage.removeItem('auth');
    localStorage.removeItem('authState');
   }
}
