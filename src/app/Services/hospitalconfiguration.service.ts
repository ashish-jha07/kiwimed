import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';
@Injectable({
    providedIn: 'root'
})
export class HospitalconfigurationService   {

    constructor(private httpService: HttpDataService) { }


      UpdateHospital(hospital: any): any {
        return <Observable<ResponseModel>> this.httpService.PostData("/Category/updatecategory",hospital)
       }

  GetHospitalById(): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/hospital/getHospitalData")
  }
  createhospital(hospital: any): any {
    
    return <Observable<ResponseModel>> this.httpService.PostData("/hospital/createhospital",hospital);
  }

  



}
