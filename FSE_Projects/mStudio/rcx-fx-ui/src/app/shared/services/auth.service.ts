import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { LoginModel } from '../models/login.model';
import { Service } from './service';
import { TokenService } from './token.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  REST_URL = environment.REST_URL;
  baseUrl = this.REST_URL + '/api/';
  private user: any = {};
  private oktaEnabled = 'false';
  private orgName = '';
  private _serverInfo: any = undefined;
  private isLoggingOut = false;
  orgPublisher = new BehaviorSubject(this.orgName);
  oktaStatusPublisher = new BehaviorSubject(this.oktaEnabled);
  serverInfoPublisher = new BehaviorSubject(this._serverInfo);
  userPermissions = new BehaviorSubject({});
  pathPermissionMap = {
    integrations: {
      list: { FX_Integration: ['read'] },
      create: { FX_Integration: ['create'] },
      edit: { FX_Integration: ['update'] },
      detail: { FX_Integration: ['read'] },
    },
    connections: {
      list: { FX_Connection: ['read'] },
      create: { FX_Connection: ['create'] },
      edit: { FX_Connection: ['update'] },
      detail: { FX_Connection: ['read'] },
    },
    templates: {
      list: { FX_IntegrationTemplate: ['read'] },
      create: { FX_IntegrationTemplate: ['create'] },
      edit: { FX_IntegrationTemplate: ['update'] },
      detail: { FX_IntegrationTemplate: ['read'] },
    },
    partners: {
      list: { FX_Partner: ['read'] },
      create: { FX_Partner: ['create'] },
      edit: { FX_Partner: ['update'] },
      detail: { FX_Partner: ['read'] },
    },
    runhistory: {
      list: { FX_RunHistory: ['read'] },
    },
    users: {
      create: { User: ['create'] },
      edit: { User: ['update'] },
      detail: { User: ['read'] },
    },
  };

  permissions: any = {
    userPermissions: {},
  };

  constructor(
    private httpClient: HttpClient,
    private router: Router,
    private service: Service,
    private tokenService: TokenService
  ) {}

  loginUser(user: LoginModel): Observable<LoginModel> {
    return this.httpClient
      .post<LoginModel>(`${this.REST_URL}/login`, user)
      .pipe(map((user) => user));
  }

  async fetchUserPermissions() {
    this.permissions = this.permissions || { userPermissions: {} };
    try {
      this.permissions.userPermissions = await firstValueFrom(
        this.service.getLoggedUserPermissions(),
      );
      this.userPermissions.next(this.permissions?.userPermissions?.permissions);
    } catch (err) {
      if (err?.errorCode === 1104) {
        this.logoutUser();
      }
    }
  }

  async setUser(): Promise<any> {
    const url = this.baseUrl + 'myaccount';
    const user = await firstValueFrom(
      this.httpClient.get<any>(url).pipe(map((result) => result)),
    );

    this.user = user || {};
    const userDetails = {
      login: this.user.login,
      email: this.user.email,
    };

    this.user.userProfile = userDetails;
  }

  async getUser(field?: string): Promise<any> {
    if (!Object.keys(this.user)?.length) {
      await this.setUser();
    }

    return field ? this.user[field] : this.user;
  }

  isLoggedIn(): boolean {
    // During logout process, keep returning true to prevent UI flicker
    if (this.isLoggingOut) {
      return true;
    }

    // TODO
    // Implementing server side validation is ideal
    const hasToken = !!this.tokenService.getAccessToken();
    const isTokenExpired = this.tokenService.isTokenExpired();
    const hasRefreshToken = !!this.tokenService.getRefreshToken();
    const oktaEnabled = sessionStorage.getItem('oktaEnabled') === 'true';

    // If token is expired but we have a refresh token and OKTA is enabled,
    // we should consider the user still logged in to allow the interceptor to handle refresh
    const loggedIn = hasToken && (!isTokenExpired || (isTokenExpired && hasRefreshToken && oktaEnabled));

    const orgName = sessionStorage.getItem('org') || '';
    const oktaEnabledStr = sessionStorage.getItem('oktaEnabled') || '';

    if (loggedIn) {
      if (this.oktaEnabled !== oktaEnabledStr) {
        this.oktaEnabled = oktaEnabledStr;
        this.oktaStatusPublisher.next(this.oktaEnabled);
      }
      if (this.orgName !== orgName) {
        this.orgName = orgName;
        this.orgPublisher.next(this.orgName);
      }
    }

    return loggedIn;
  }

  logoutUser(forceRedirect = false) {
    // Set flag to prevent UI flicker during logout
    this.isLoggingOut = true;

    // Store OKTA status before clearing
    const wasOktaEnabled = sessionStorage.getItem('oktaEnabled') === 'true';

    if (forceRedirect) {
      // Session expired - skip API call, just clear tokens and redirect
      this.clearSessionAndTokens(wasOktaEnabled);
      window.location.replace('/int-login');
      return;
    }

    if (!this.isLoggedIn()) {
      sessionStorage.removeItem('token');
      this.goToLogin({});
      return;
    }

    this.user = undefined;

    // Call logout API first (while token is still available), then clear tokens
    return this.httpClient.get<any>(`${this.baseUrl}logout`).subscribe(
      (response) => {
        this.clearSessionAndTokens(wasOktaEnabled);
        this.goToLogin(response);
      },
      () => {
        this.clearSessionAndTokens(wasOktaEnabled);
        this.goToLogin({});
      },
    );
  }

  private clearSessionAndTokens(wasOktaEnabled: boolean) {
    // Clear all tokens using token service
    this.tokenService.clearTokens();
    // Clear session storage
    if (wasOktaEnabled) {
      sessionStorage.removeItem('RCX_username');
      sessionStorage.removeItem('oktaEnabled');
    }
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('org');
    sessionStorage.removeItem('userLimits');
    // Update OKTA status in the service
    this.oktaEnabled = 'false';
    this.oktaStatusPublisher.next(this.oktaEnabled);
  }

  goToLogin(response: any): void {
    if (response && response.postLogoutRedirect) {
      // Reset flag before Angular navigation (app doesn't reload)
      this.isLoggingOut = false;
      this.router.navigate(['/logout']);
    } else {
      // Keep flag true for window.location.replace (app will reload anyway)
      window.location.replace('/int-login');
    }
  }

  getToken(): string {
    return this.tokenService.getAccessToken();
  }

  async fetchServerInfo(): Promise<any> {
    const url = this.REST_URL + `/serverinfo`;  
    return firstValueFrom(
      this.httpClient.get<any>(url).pipe(
        map((data) => {
          this._serverInfo = data;
          this.serverInfoPublisher.next(this._serverInfo);
          return this._serverInfo;
        })
      )
    );
  }

  async getServerInfo() {
    if(!this._serverInfo) {
      await this.fetchServerInfo();
    }
    return this._serverInfo;
  }

  resetPassword(params: any): Observable<any> {
    const url = this.REST_URL + '/reset-password?client=fxui';

    return this.httpClient.post<any>(url, params).pipe(map((user) => user));
  }

  sendUserId(params: any): Observable<any> {
    const url = this.REST_URL + '/send-userid?locale=en';

    return this.httpClient.post<any>(url, params).pipe(map((user) => user));
  }
}
