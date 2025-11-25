import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';
@Injectable({
  providedIn: 'root'
})
export class InstrumentService {


  constructor(private httpService: HttpDataService) { }

  GetInstrumentTypes(){
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getinstrumentstype");
  }
  GetInventoryTypes(){
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getinventorytype");
  }
  GetInstrumentsStatus(){
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getinstrumentsstatus");
  }
  GetStockType(){
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getallstocktypes");
  }
  RemoveImage(instrumentId: string): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/Removeimage?instrumentId="+instrumentId);
  }
  deleteInstrument(instrumentId): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/deleteinstrument?id="+instrumentId);
   
  }
  EditInstrument(formdata: FormData): any {
    return <Observable<ResponseModel>> this.httpService.PostData("/instruments/editinstrument",formdata);
  }

  GetInstrumentDataById(InstrumentId: string): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getInstrumentData?instrumentId="+InstrumentId);

  }

  EditInstrumentIndividual(value: any): any {
    return <Observable<ResponseModel>> this.httpService.PostData("/instruments/editInstrumentIndividual",value);
    
  }
  getInstrumentIndividual(InstrumentId: string, search,status): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getInstrumentsIndividuals?instrumentId="+InstrumentId+"&&search="+search+"&&statusid="+status);
    
  }
  getPurchasedRecord(InstrumentId: string): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getInstrumentPurchaseList?instrumentId="+InstrumentId);
    
  }
  getInstrumentIndividualById(InstrumentId, Id): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/Instruments/getindividualinstrumentbyid?id="+Id+"&InstrumentId="+InstrumentId);
    
  }
  importInstruments(data): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/Instruments/ImportInstruments", data);
  }

  GetAllInstrument(value, pno) {
    return <Observable<ResponseModel>>this.httpService.GetData("/Instruments/getallinstrument?spec=" + value.spec + "&category=" + value.category + "&type=" + value.type + "&inventory=" + value.inventory + "&search=" + value.search + "&pno=" + pno + "&location=" + value.Location);
    }
    GetAllInstrumentList(value, pno) {
      return <Observable<ResponseModel>>this.httpService.GetData("/Instruments/getallinstrumentlist?spec=" + value.spec + "&category=" + value.category + "&type=" + value.type + "&inventory=" + value.inventory + "&search=" + value.search + "&pno=" + pno + "&location=" + value.Location);
      }
    
    SaveInstrument(instrument): any {
      return <Observable<ResponseModel>> this.httpService.PostData("/Instruments/createinstrument",instrument);
    }
    AddStock(stock): any {
      return <Observable<ResponseModel>> this.httpService.PostData("/Instruments/addstock",stock);
    }
    EditStock(stock): any {
      return <Observable<ResponseModel>> this.httpService.PostData("/Instruments/Editstock",stock);
    }
    GetEditStock(id,instrumentId){
      return <Observable<ResponseModel>> this.httpService.GetData("/Instruments/getaddstockbyid?id="+id+"&InstrumentId="+instrumentId);
    }
  
    GetStockHistory(InstrumentId): any {
      return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getInsrumentHistory?instrumentId="+InstrumentId);
    }

    DisposeInstrument(value: any): any {
    return <Observable<ResponseModel>> this.httpService.PostData("/instruments/disposeinstrument",value);
    }
    GetDisposeReason(){
      return <Observable<ResponseModel>> this.httpService.GetData("/Instruments/getDisposeReason");

    }
   
    GetIndividualInstrumentHistory(InstrumentId: string, id: any): any {
      return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getIndividualinstrumenthistory?InstrumentId="+InstrumentId+"&id="+id);

    }
  
    GetInstrumentImage(InstrumentId: string): any {
      return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getinstrumentimage?InstrumentId="+InstrumentId);

    }

    SearchInstrumentByBarCode(barCode: any,setid: any): any {
      return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getinstrumentbybarCode?barcode="+barCode+"&setid="+setid);
     
    }
    getInstrumentPurchaseReport(searchvalue): any {
      return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getInstrumentpurchasereport?operatorId="
      +searchvalue.OperatorId+"&from="+searchvalue.from+"&to="+searchvalue.to);
     
    }
    GetAllfrequentlyusedDetail(value){
    
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/frequentlyusedinstrumentdetail?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search+"&department="+value.department);
  }
  GetAllNeverusedDetail(value){
    
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/neverusedinstrumentdetail?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search+"&department="+value.department);
  }
  SingleInstrumentreportDetail(value){
    
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/singleinstrumentuseddetail?from="+value.from+"&to="+value.to+"&search="+value.search);
  }
  GetallpurchaseinstrumentDetail(value){
    
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/purchaseinstrumentreport?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search+"&operatorname="+value.operator);
  }
  DownloadFileXl(search) {
    return <Observable<Blob>>this.httpService.DownloadFileXL("/instruments/instrumentslistreportxlsx?search="+search);
  }
  
  CheckInstrument(instrument: any): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/getinstrument?instrument="+instrument);
     
   }

   GetSubCategory(CategoryId): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/Category/GetSubCategory?CategoryId="+CategoryId);
  }

  deleteIndvidualInstrument(barcode): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/instruments/deleteIndividualinstrument?barcode="+barcode);
   
  }



}
