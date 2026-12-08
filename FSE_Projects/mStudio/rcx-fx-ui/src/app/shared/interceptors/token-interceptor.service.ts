import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { LoaderService } from '../services/loader.service';

import { catchError, finalize, switchMap } from 'rxjs/operators';
import { AlertService } from '../services/alert.service';
import { TokenService } from '../services/token.service';

export class RcxError {
  httpStatusCode: number;
  httpStatusText: string;
  url: string;
  errorMessage: string;
  errorCode: number;
  name: string;
  message: string;
  code: number;
  description: string;
  data: any;
  status: any;
  errors: any;
}
@Injectable()
export class TokenInterceptorService implements HttpInterceptor {
  private _pendingRequests = 0;

  constructor(
    private auth: AuthService,
    private loaderService: LoaderService,
    private alertService: AlertService,
    private tokenService: TokenService,
  ) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler,
  ): Observable<HttpEvent<any>> {
    this._pendingRequests++;
    if (1 === this._pendingRequests) {
      this.loaderService.setIsLoading(true);
    }

    // Skip token refresh for certain URLs (like the token refresh endpoint itself)
    if (this.shouldSkipTokenRefresh(request.url)) {
      return this.handleRequest(request, next);
    }

    // Check if token is expired and needs refresh (only applies when OKTA is enabled)
    if (sessionStorage.getItem('refreshToken') && sessionStorage.getItem('oktaEnabled') === 'true' 
      && this.tokenService.isTokenExpired()) {
        return this.tokenService.refreshToken().pipe(
          switchMap(() => {
            // After token refresh, proceed with the request using the new token
            return this.handleRequest(request, next);
          }),
          catchError(error => {
            // Only log out if this is a genuine refresh failure, not a "refresh in progress" error
            if (error !== 'Token refresh already in progress') {
              this.tokenService.clearTokens();
              this.alertService.errorAlert('Your session has expired. Please log in again.');
              setTimeout(() => {
                this.auth.logoutUser(true);
              }, 200);
            }

            // Ensure the loader is turned off in case of error
            this._pendingRequests--;
            if (0 === this._pendingRequests) {
              this.loaderService.setIsLoading(false);
            }
            
            return throwError(() => error);
          })
        )
      }
    // Token is still valid, proceed with the request
    return this.handleRequest(request, next);
  }


  private handleRequest(request: HttpRequest<any>, next: HttpHandler):Observable<HttpEvent<any>> {
    const authToken = this.tokenService.getAccessToken();
    const authReq = request.clone({
      setHeaders: { Authorization: `Bearer ${authToken}` },
      setParams: {
        locale: 'en',
        offset: `${-new Date().getTimezoneOffset()}`,
      },
    });

    return next.handle(authReq).pipe(
      catchError((httpError: any) => {
        if (
          httpError.error &&
          (httpError.error.code === 1005 ||
            httpError.error.code === 1008 ||
            httpError.error.code === 1009 ||
            httpError.error.code === 1010)
        ) {
          this.alertService.errorAlert(httpError.error.message);
          setTimeout(() => {
            this.auth.logoutUser(true);
          }, 200);
        }
        const error: RcxError = new RcxError();

        if (httpError instanceof HttpResponse) {
          error.httpStatusCode = httpError.status;
          error.httpStatusText = httpError.statusText;
          error.url = httpError.url;
          const body: RcxError[] = JSON.parse(httpError.body);

          if (body && body[0]) {
            error.errorMessage = body[0].message;
            error.errorCode = body[0].code;
            if (body[0].code === 1504) {
              error.errors = body[0].errors;
            }
          }
        } else if (httpError instanceof HttpErrorResponse) {
          error.httpStatusCode = httpError.status;
          error.httpStatusText = httpError.statusText;
          error.url = httpError.url;
          const body: RcxError | RcxError[] = httpError.error;

          if (body) {
            if (Array.isArray(body)) {
              error.errorMessage = body[0].message;
              error.errorCode = body[0].code;
              if (body[0].code === 1504) {
                error.errors = body[0].errors;
              }
            } else {
              error.errorMessage =
                body.message ||
                (body.errors && body.errors[0] && body.errors[0].message);
              error.errorCode =
                body.code ||
                (body.errors && body.errors[0] && body.errors[0].code);
              error.errors = body.errors;
            }
          }
          if (error.httpStatusCode === 0) {
            error.errorMessage =
              'Network error: Looks like you have' +
              ' an unstable network at the moment, please try again when network stabilizes';
            error.errorCode = 0;
          }
        } else {
          error.errorMessage = httpError.message
            ? httpError.message
            : httpError.toString();
        }

        return throwError(error);
      }),
      finalize(() => {
        this._pendingRequests--;
        const lastAPIAccess = new Date(new Date().getTime()).toISOString();

        sessionStorage.setItem('lastAPIAccess', lastAPIAccess);
        if (0 === this._pendingRequests) {
          this.loaderService.setIsLoading(false);
        }
      }),
    );
  }

  /**
   * Check if we should skip token refresh for certain URLs
   */
  private shouldSkipTokenRefresh(url: string): boolean {
    const skipUrls = [
      '/login',
      '/logout',
      '/refresh-token',
      '/int-login',
      '/callback',
      '/api/logout'
    ];

    return skipUrls.some(skipUrl => url.includes(skipUrl));
  }
}
