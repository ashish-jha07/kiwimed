import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';
import { HomeService } from '../Services/home.service';

@Injectable({
  providedIn: 'root'
})
export class ORSchedulerService {

  constructor(private httpService: HttpDataService, private homeService: HomeService,
  ) { }

  GetDoctors(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/orscheduler/GetDoctorsList");
  }
  FindItemsByNameForORScheduler(itemName: string, typeid: number): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/orscheduler/FindItemsByNameForORScheduler?itemName=" + itemName + "&typeId=" + typeid);
  }
  SaveCaseCartRequest(data): any {

    return <Observable<ResponseModel>>this.httpService.PostData("/orscheduler/SaveCaseCartRequest", data);
  }
  GetschedulerList(filterValues): any {
    debugger;
    return <Observable<ResponseModel>>this.httpService.GetData(`/orscheduler/GetCaseCartForORScheduler?caseID=${filterValues.CaseId}&operatingRoom=${filterValues.OperationRoom}&doctor=${filterValues.DoctorId}&cartStatus=${filterValues.CartStatus}&surgeryDate=${filterValues.SurgeryDate}&Page=${filterValues.PageNo}&pageSize=${filterValues.PageSize}`);
    //GetschedulerList(caseid,operatingroom,doctor,CartStatus,SurgeryDate,Page,PageSize): any {
    //return <Observable<ResponseModel>>this.httpService.GetData("/orscheduler/GetCaseCartForORScheduler?caseID" + caseid + "&operatingRoom=" + operatingroom + "&doctor=" + doctor + "&cartStatus" + CartStatus + "&DateTime" + SurgeryDate + "&page" + Page + "&pageSize" + PageSize);
  }

  GetCaseCartRequestedItems(caseid, typeid) {
    return <Observable<ResponseModel>>this.httpService.GetData("/orscheduler/GetCaseCartItems?caseId=" + caseid + "&typeId=" + typeid);
  }
  GetCaseCartRequest(caseid) {
    return <Observable<ResponseModel>>this.httpService.GetData("/orscheduler/GetCaseCartRequest?caseId=" + caseid);
  }
  UpdateCaseCartRequestStatus(caseId, status) {
    return <Observable<ResponseModel>>this.httpService.GetData("/orscheduler/UpdateCaseCartRequestStatus?caseId=" + caseId + "&status=" + status);
  }

  UpdateCaseCartRequestStatusWithCart(caseId, status, cartId) {
    return <Observable<ResponseModel>>this.httpService.GetData("/orscheduler/UpdateCaseCartRequestStatusWithCart?caseId=" + caseId + "&status=" + status + "&cartId=" + cartId);
  }

  DeleteCaseCart(caseId) {

    return <Observable<ResponseModel>>this.httpService.GetData("/orscheduler/DeleteCaseCart?caseId=" + caseId);
  }

  PrepareRequestedCaseCart(data): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/orscheduler/PrepareRequestedCaseCart", data);
  }

  DispatchCaseCart(data): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/orscheduler/DispatchCaseCart", data);
  }
  NotificationInsert(data): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/orscheduler/NotificationInsert", data);
  }
}

