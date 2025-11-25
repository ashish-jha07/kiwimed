import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';
@Injectable({
  providedIn: 'root'
})
export class PatientAssociationService {



  constructor(private httpService: HttpDataService) { }

  GetInstrumentStockDetail(instrumentId) {
    return <Observable<ResponseModel>>this.httpService.GetData("/patientAssociation/getInstrumentStockDetail?InstrumentId=" + instrumentId );
  }
  GetOTMiscellaneousList(itemName) {
    return <Observable<ResponseModel>>this.httpService.GetData("/patientAssociation/getmiscellaneous?itemName=" + itemName);
  }
  GetAssociationDetailbyBarCode(barCode) {
    return <Observable<ResponseModel>>this.httpService.GetData("/patientAssociation/getAssociation?barCode=" + barCode);
  }
  GetAssociationDetailbyBarCodeMisc(barCode) {
    return <Observable<ResponseModel>>this.httpService.GetData("/patientAssociation/getAssociationMisc?barCode=" + barCode);
  }
  //for fnish asso
  AssociationInsert(associationViewModel) {
    debugger;
    return <Observable<ResponseModel>>this.httpService.PostData("/PatientAssociation/associationInsert", associationViewModel);
  }
  AssociationItemsInsert(associationId , barCode , quantity, associationOn): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/PatientAssociation/associationItemsInsert?associationId=" + associationId + "&barCode=" + barCode + "&quantity=" + quantity + "&associationOn=" + associationOn);

  }
  getPatientAssociationReport(searchvalue: any): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/PatientAssociation/getpatientassociationreport?operatorId="
    +searchvalue.OperatorId+"&from="+searchvalue.from+"&to="+searchvalue.to);
    
  }
  GetItemDetail(ItemBarcode,AssociationId){
    return <Observable<ResponseModel>> this.httpService.GetData("/PatientAssociation/patientassociationitemdetail?itembarcode="+ItemBarcode +"&associationid="+AssociationId);
  
   }
   GetItemDetailReport(ItemBarcode,AssociationId){
    return <Observable<ResponseModel>> this.httpService.GetData("/machines/getsetitemdetaillist?itembarcode="+ItemBarcode +"&associationid="+AssociationId);
  
   }
   Getpatientmrninfo(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/PatientAssociation/patientmrnnodetail?mrnnumber=" + value.patientmrnno);
  }
  getPatientAssociationreportBySP(value) {
    debugger;
    return <Observable<ResponseModel>>this.httpService.GetData("/PatientAssociation/getPatientAssociationreportBySP?from=" + value.from + "&to=" + value.to +
      "&location=" + value.Location + "&itemBarcode=" + value.itemBarcode + "&mrnNo=" + value.patientmrnno);
  }

  
  getLocationTypes(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/PatientAssociation/GetLocationTypes");
  }
  getAllLocationsList(searchString,locationType,status): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/PatientAssociation/GetAllLocationsList?searchString=${searchString}&locationType=${locationType}&status=${status}`);
  }

  getAllLocationsForDropDown(locationType): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/PatientAssociation/GetAllLocationForDropDown?locationType=${locationType}`);
  }
  getAllLocationsByIdOrBarCode(id,barCode="",locationType=0): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/PatientAssociation/GetAllLocationByIdOrBarCode?id=${id}&barCode=${barCode}&locationType=${locationType}`);
  }
  SaveAndUpdateAllLocation(data): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/PatientAssociation/SaveAndUpdateAllLocation", data);
  }

  getAllLocationsListforUser(searchString,locationType,status): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/PatientAssociation/getAllLocationsListforUser?searchString=${searchString}&locationType=${locationType}&status=${status}`);
  }

  getLocationsData(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/location/getlocattiondata");
  }
 


}
