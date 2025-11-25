import { Injectable } from '@angular/core';
import { ResponseModel } from '../Models/response-model';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CaseCartInventoryService {

  constructor(private httpService: HttpDataService) { }

  // getAllMissingList(){
  //   return <Observable<ResponseModel>> this.httpService.GetData("/ControlPoint/getControlPoint");
  // }

  

  InsertVehicleInventroy(FormData): any {
    debugger;
    return <Observable<ResponseModel>>this.httpService.PostData("/VehicleInventory/InsertVechileInventroy", FormData);
  }

  InsertCartInventroy(FormData): any {
    debugger;
    return <Observable<ResponseModel>>this.httpService.PostData("/CaseCart/InsertCartInventroy", FormData);
  }

  GetAllCaseCart(value, pno) {
  
    return <Observable<ResponseModel>>this.httpService.GetData("/CaseCart/GetCartInventoryListSP?LDimension=" + value.LDimension + "&BDimension=" + value.BDimension +
      "&HDimension=" + value.HDimension + "&Shelfno=" + value.Shelfno +
      "&cartType=" + value.cartType +  "&search=" + value.search + "&pno=" + pno);
  }

  GetCartRecordById(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/CaseCart/GetCartInventoryByID?Id=" + value);
  }

  GetAllVehicleCart(value, pno) {
    return <Observable<ResponseModel>>this.httpService.GetData("/VehicleInventory/GetVehicleInventoryListSP?Modal=" + value.Modal +
      "&cartType=" + value.cartType + "&search=" + value.search + "&pno=" + pno);
  }

  GetVehicleRecordById(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/VehicleInventory/GetVehicleInventoryByID?Id=" + value);
  }

  GetAllGPS() {
    return <Observable<ResponseModel>>this.httpService.GetData("/VehicleInventory/GPSListSP");
  }

  GetGPSRecordById(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/VehicleInventory/GetGPSByID?Id=" + value);
  }

  InsertGPS(FormData): any {
    debugger;
    return <Observable<ResponseModel>>this.httpService.PostData("/VehicleInventory/GPSInsert", FormData);
  }

}
