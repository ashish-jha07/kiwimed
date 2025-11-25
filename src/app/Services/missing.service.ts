import { Injectable } from '@angular/core';
import { ResponseModel } from '../Models/response-model';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MissingService {

  constructor(private httpService: HttpDataService) { }

  // getAllMissingList(){
  //   return <Observable<ResponseModel>> this.httpService.GetData("/ControlPoint/getControlPoint");
  // }

  getAllMissingList(search:string,pno) {
    return <Observable<ResponseModel>>this.httpService.GetData("/Missing/getMissingList?search="+search+"&pno="+pno);
  }

  getMissingEditDataById(id: string): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/Missing/getMissingDataById?id="+id);

  }

  addMissing(value: any): any {
    return <Observable<ResponseModel>> this.httpService.PostData("/Missing/addMissing", value);
  }

  updateMissing(value: any): any {
    return <Observable<ResponseModel>> this.httpService.PostData("/Missing/updateMissing", value);
  }

  getMissingLocations(){
    return <Observable<ResponseModel>> this.httpService.GetData("/Missing/getMissingLocations");
  }

  getByBarcode(barcode){
    console.log(barcode)
    return <Observable<ResponseModel>> this.httpService.GetData("/Missing/getByBarcode?barcode="+barcode);
  }
  getByBarcodeForMissing(barcode){
    console.log(barcode)
    return <Observable<ResponseModel>> this.httpService.GetData("/Missing/getByBarcodeformissing?barcode="+barcode);
  }

  GetAllmissingDetail(value){
    
    return <Observable<ResponseModel>> this.httpService.GetData("/Missing/getmissingdetail?from="+value.from+"&to="+value.to+"&status="+value.status+"&search="+value.search);
  }
  DownloadFileXl(search) {
    return <Observable<Blob>>this.httpService.DownloadFileXL("/Missing/missinglistreportxlsx?search="+search);
  }

}
