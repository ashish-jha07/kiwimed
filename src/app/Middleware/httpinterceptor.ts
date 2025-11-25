import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserService } from '../Services/user.service';

@Injectable()
export class JWTIntereptorService implements HttpInterceptor{

    constructor(public user: UserService) {
        
    }


  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    
    
    let token  = sessionStorage.getItem('AuthToken');
    if (token!=null && token !="") {
      
            request = request.clone({
                setHeaders: { 
                    authorizedtoken: `Bearer:${token}`
                }
            });
    }

    return next.handle(request);
}
}
