import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { catchError } from "rxjs/operators";
import { throwError, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CommonAlertService } from '../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Router } from '@angular/router';
import { Options } from 'selenium-webdriver/opera';
import { ResponseModel } from '../Models/response-model';


@Injectable({
  providedIn: 'root'
})
export class HttpDataService {
   headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Access-Control-Allow-Credentials':'false',
    'Access-Control-Allow-Headers':'Content-Type',
    'Access-Control-Allow-Methods' : '*',
     'Access-Control-Allow-Origin': '*',
     'Licensekey': environment.LicenseKey
  });

  adminHeader = {
    headers: new HttpHeaders({
      'Licensekey': environment.LicenseKey
    })
  };

  public endpointurl:any = environment.apiEndpoint;
  public reportBaseUrlXL: any =  environment.reportBaseUrlXL;
  public reportBaseUrlPdf: any = environment.reportBaseUrlPdf;
  public adminEndPointUrl:any = environment.adminEndPointUrl;
  
  constructor(private httpClient : HttpClient, private alertService: CommonAlertService,private loader:NgxSpinnerService,private route:Router) { 

  }



  GetData(url){
    return this.httpClient.get(this.endpointurl + url)
    .pipe(catchError(error=> this.handleError(error)));
  }

  PostData(url, Data){
  return this.httpClient.post(this.endpointurl+url,Data )
    .pipe(catchError(error=> this.handleError(error)));
  }

  handleError(error:HttpErrorResponse) {
    debugger;
    this.loader.hide()
    this.alertService.ShowErrorAlert(this.GetErrorMessage(error));
    if(error.status==401){
      this.route.navigateByUrl("/public/login");
    }
    return throwError(error);
  }
  GetErrorMessage(error: HttpErrorResponse): any {
   switch(error.status){
     case 500:{
       return "Internal Server Error";
     }
     case 401 :{
       return "Unauthorized User";
     }
     case 404 :{
       return "Not Found";
     }
     default:{
       return "Not able to connect with server. Please try again.";
     }
   }
  }

  DownloadFilePdf(url: any): any {
    return this.httpClient.get<Blob>(this.reportBaseUrlPdf+url,{headers: this.headers , responseType: 'blob' as 'json' })
    .pipe(catchError(error=> this.handleError(error)));
  }
  DownloadFileXL(url: any): any {
    return this.httpClient.get<Blob>(this.reportBaseUrlXL+url,{headers: this.headers, responseType: 'blob' as 'json'  })
    .pipe(catchError(error=> this.handleError(error)));
  }

  GetDataAdmin(url) {
    return this.httpClient.get(this.adminEndPointUrl + url, this.adminHeader)
      .pipe(catchError(error => this.handleError(error)));
  }

  PostDataAdmin(url, Data) {
    return this.httpClient.post(this.adminEndPointUrl + url, Data,  this.adminHeader )
      .pipe(catchError(error => this.handleError(error)));
  }
  DownloadFileFromAdmin(fileName: any): any {
    return this.httpClient.get<Blob>(this.adminEndPointUrl + "/ticket/downloadfile?fileName=" + fileName, { headers: this.headers, responseType: 'blob' as 'json' })
      .pipe(catchError(error => this.handleError(error)));
  }
  GetDataBaseURL(baseURL){
    return this.httpClient.get(baseURL)
    .pipe(catchError(error=> this.handleError(error)));
  }
}
