import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { User } from './user';

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
};

@Injectable({
  providedIn: 'root',
})
export class LeadStore {
  private userUrl = 'https://ycb1sb6t8e.execute-api.us-west-2.amazonaws.com/default/LeadStorw';

  constructor(private http: HttpClient) {}

  /** Save an enquiry. Errors are logged and re-thrown so the form can tell the visitor. */
  formSubmit(user: User): Observable<unknown> {
    return this.http.post<unknown>(this.userUrl, user, httpOptions).pipe(
      tap((response) => console.log('Form submitted successfully:', response)),
      catchError((error: HttpErrorResponse) => {
        console.error(`formSubmit failed: ${error.message}`, error);
        return throwError(() => error);
      }),
    );
  }
}
