import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';

@Injectable({
  providedIn: 'root'
})
export class SetService {
  constructor(private httpService: HttpDataService) { }

  GetStatusHistory(setId) {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getstatushistory?setid=" + setId);
  }
  GetSterilizationProcessIdByDetailsId(id) {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getsterilizationprocessidbydetailsid?id=" + id);
  }

  GetLabelCode(id) {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/GetLabelCode?id=" + id);
  }
  UpdateSet(formdata: FormData): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/set/updateset", formdata);
  }
  deleteset(setid): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/deleteset?setid=" + setid);
  }
  GetDepartments(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getdepartment");
  }
  GetLocations(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getlocations");
  }
  GetCustomers(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getcustomers");
  }
  GetSetRecordById(SetId: number): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getsetrecordbyid?id=" + SetId);
  }
  GetSetStatus() {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getsetstatus");
  }
  savesets(sets): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/set/createset", sets);
  }
  GetAllsets(value, pno) {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getallset?spec=" + value.spec + "&department=" + value.department + "&type=" + value.type + "&status=" + value.Status + "&search=" + value.search + "&pno=" + pno);
  }
  GetAllsetName(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getallsetlistname?spec=" + value.spec + "&department=" + value.department + "&type=" + value.type + "&search=" + value.search);
  }
  GetSetType() {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getsettype");
  }
  Getsetname() {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getallsetname");
  }
  GetSetItem(setid, itemBarCode = '', isReceivedItem=false): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/Getviewinstrument?setid=" + setid + "&itemBarCode=" + itemBarCode + "&isReceivedItem=" + isReceivedItem);
  }
  GetSetItemList(setid, itemBarCode = '', isReceivedItem=false): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/Getviewinstrumentlist?setid=" + setid + "&itemBarCode=" + itemBarCode + "&isReceivedItem=" + isReceivedItem);
  }

  getAllInstrumentViewRemve(setid, barcode, instrumentid) {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/GetIndivisualremovelist?setid=" + setid + "&barcode=" + barcode + "&instrumentid=" + instrumentid);
  }
  GetIndivisualremovelistByLabel(setid, barcode, instrumentid) {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/GetIndivisualremovelistByLabel?setid=" + setid + "&barcode=" + barcode + "&instrumentid=" + instrumentid);
  }
  RemoveIndiviualbyid(setid, barcode, id) {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/removeindividuallist?setid=" + setid + "&barcode=" + barcode + "&instrumentid=" + id);
  }

  Removestockbyid(setid, barcode, quantity) {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/removestock?setid=" + setid + "&barcode=" + barcode + "&quantity=" + quantity);
  }
  GetSetImages(SetId: number): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getsetimages?setId=" + SetId);
  }
  DeleteImage(imageId: any, SetId: number, name: any): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/deletesetimage?Id=" + imageId + "&SetId=" + SetId + "&filename=" + name);
  }
  AddExistingInstrument(setId, barcode, qty): any {
    if (qty == null) {
      return <Observable<ResponseModel>>this.httpService.GetData("/set/addexistinginstrument?SetId=" + setId + "&barcode=" + barcode);
    }
    else {
      return <Observable<ResponseModel>>this.httpService.GetData("/set/addexistinginstrument?SetId=" + setId + "&barcode=" + barcode + "&quantity=" + qty);

    }
  }
  GetSetIndicatorDetails(ItemId: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/set/getsetindicatordetails?id=" + ItemId);
  }

  DownloadFileXl(search) {
    return <Observable<Blob>>this.httpService.DownloadFileXL("/set/setlistreportxlsx?search="+search);
  }

  CheckSet(set: any): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/set/getset?set="+set);
     
   }

}
