import { Injectable } from '@angular/core';
import { ResponseModel } from '../Models/response-model';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VehicleInventoryService {

  constructor(private httpService: HttpDataService) { }

  // getAllMissingList(){
  //   return <Observable<ResponseModel>> this.httpService.GetData("/ControlPoint/getControlPoint");
  // }

  

 
  InsertVehicleInventroy(FormData): any {
    debugger;
    return <Observable<ResponseModel>>this.httpService.PostData("/VehicleInventory/InsertVechileInventroy", FormData);
  }

  GetAllCaseCart(value, pno) {
    return <Observable<ResponseModel>>this.httpService.GetData("/CaseCart/GetCartInventoryListSP?Dimesion=" + value.Dimesion + "&Shelfno=" + value.Shelfno +
      "&cartType=" + value.cartType +  "&search=" + value.search + "&pno=" + pno);
  }

  GetCartRecordById(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/CaseCart/GetCartInventoryByID?Id=" + value);
  }

}
