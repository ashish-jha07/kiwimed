import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';

@Injectable({
  providedIn: 'root'
})
export class DamagedService {

  constructor(private httpService: HttpDataService) { }

  // updateMissing(value: any): any {
  //   return <Observable<ResponseModel>>this.httpService.PostData("/SystemConfig/updateSystemConfig", value);
  // }getAllMissingList

  getAllDamagedList(search: string, status, pno) {
    return <Observable<ResponseModel>>this.httpService.GetData("/DamagedRepair/getAllDamagedRepairList?search=" + search + "&pno=" + pno + "&status=" + status);
  }

  getDamagedById(id: number): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/DamagedRepair/getDamagedDataById?id=" + id);
  }

  getDamagedStatus(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/DamagedRepair/getDamagedStatus");
  }

  addDamaged(value: any):  any {
    return <Observable<ResponseModel>>this.httpService.PostData("/DamagedRepair/addDamaged", value);
  }

  addDamagedRepair(value: any): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/DamagedRepair/addDamagedSentToRepair", value);
  }

  addDamagedDiscard(value: any): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/DamagedRepair/addDiscardInstruments", value);
  }

  addDamagedReceive(value: any): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/DamagedRepair/addReceiveInstruments", value);
  }
  GetAlldamagedDetail(value){
    
    return <Observable<ResponseModel>> this.httpService.GetData("/DamagedRepair/getdamageddetail?from="+value.from+"&to="+value.to+"&status="+value.status+"&search="+value.search);
  }
  GetAllRepairDetail(value){
    
    return <Observable<ResponseModel>> this.httpService.GetData("/DamagedRepair/getrepairdetail?from="+value.from+"&to="+value.to+"&status="+value.status+"&search="+value.search+"&vendorname="+value.vendorname);
  }
  GetAllDescardDetail(value){
    
    return <Observable<ResponseModel>> this.httpService.GetData("/DamagedRepair/getdescarddetail?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search);
  }
  
  DownloadFileXl(search) {
    return <Observable<Blob>>this.httpService.DownloadFileXL("/DamagedRepair/damagelistreportxlsx?search="+search);
  }
}
