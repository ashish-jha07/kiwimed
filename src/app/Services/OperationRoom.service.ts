import { Injectable } from '@angular/core';
import { ResponseModel } from '../Models/response-model';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OperationRoomService {

  constructor(private httpService: HttpDataService) { }

  // getAllMissingList(){
  //   return <Observable<ResponseModel>> this.httpService.GetData("/ControlPoint/getControlPoint");
  // }

  

  getCountSheetData(barcode){
    console.log(barcode)
    return <Observable<ResponseModel>>this.httpService.GetData("/OperationRoom/getCountSheetData?barcode="+barcode);
  }
  
  GetsterilizationID(id) {
   
    return <Observable<ResponseModel>>this.httpService.GetData("/OperationRoom/GetsterilizationID?id=" + id);
  }

  SaveIncidentReport(FormData): any {
    debugger;
    return <Observable<ResponseModel>>this.httpService.PostData("/OperationRoom/SaveIncident", FormData);
  }

  ReceivedItemsInsert(FormData): any {
    debugger;
    return <Observable<ResponseModel>>this.httpService.PostData("/OperationRoom/ReceivedItemsInsertSP", FormData);
  }
  GetAllNearExpiryInstrumentDetail(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/OperationRoom/GetAllNearExpiryInstrumentDetail?from=" + value.from + "&to=" + value.to);
  }
  GetAllExpiredInstrumentDetails(search:string) {
    return <Observable<ResponseModel>>this.httpService.GetData("/OperationRoom/GetAllExpiredInstrumentDetails?search=" + search);
  }
  GetCurrentStockReport(search: string,locationId:number,status:number) {
    return <Observable<ResponseModel>>this.httpService.GetData(`/OperationRoom/GetCurrentStockReport?search=${search}&locationId=${locationId}&status=${status}`);
  }
  GetOTReceivedCarts(searchParams) {
    return <Observable<ResponseModel>>this.httpService.GetData(`/OperationRoom/GetOTReceivedCarts?CartId=${searchParams.CartId}&From=${searchParams.From}&To=${searchParams.To}&Page=${searchParams.Page}&PageSize=${searchParams.PageSize}`);
  }

  GetCartItems(DispatchCartsId) {
    return <Observable<ResponseModel>>this.httpService.GetData(`/OperationRoom/GetCartItems?dispatchCartsId=${DispatchCartsId}`);
  }
  
}
