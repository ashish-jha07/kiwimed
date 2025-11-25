import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';

@Injectable({
  providedIn: 'root'
})
export class CssdService {


  GetItemRecordByBarCode(ItemBarCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/getitemsbybarcode?barcode=" + ItemBarCode);
  }
  GetCSSDItemByBarCode(ItemBarCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/getcssditemsbybarcode?barcode=" + ItemBarCode);
  }
  // Incident Reporting
  GetIncidentTypes(IncidentType: number): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/getIncidentTypes?incidentFor=" + IncidentType);
  }
  SaveIncidentType(formdata): any {
    debugger;
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/saveIncidentType", formdata);
  }
  GetIncidentReport(listType: number, incidentType: number, reportedBy: number, reportedAt: number, itemId: string, pageNo: number, pageLimit: number): any {
    debugger;
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/getIncidentReport?TypeId=${listType}&IncidentType=${incidentType}&ReportedBy=${reportedBy}&ReportedAt=${reportedAt}&ItemId=${itemId}&PageNo=${pageNo}&PageSize=${pageLimit}`);
  }
  SaveIncident(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/saveIncident", formdata);
  }
  SaveIncidentForUnloadSterilizer(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/saveIncidentForUnloadSterilizer", formdata);
  }
  ValidateItemForIncident(IncidentType: number, barCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/validateItemForIncident?incidentFor=" + IncidentType + "&BarCode=" + barCode);
  }
  //
  SaveLocationMonitoring(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/saveLocationMonitoring", formdata);
  }
  // Control & Packing
  ValidateItem(ValidateFor: number, barCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/validateItem?validateFor=" + ValidateFor + "&BarCode=" + barCode);
  }
  ValidateReceiveItem(RequestId: number, barCode: string,ValidateFor:number=1): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/ValidateReceiveItem?requestId=" + RequestId + "&BarCode=" + barCode + "&ValidateFor=" + ValidateFor);
  }
  GetSetItems(setId: number, setProceedType: number = 1): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/getSetItems?setId=${setId}&setProceedType=${setProceedType}`);
  }
  SaveSetAssemblyData(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/saveSetAssemblyData", formdata);
  }
  SaveLoadSterilizerData(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/saveLoadSterilizerData", formdata);
  }
  ValidateItemForSetContent(ValidateFor: number, barCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/validateItemForSetContent?ValidateFor=" + ValidateFor + "&BarCode=" + barCode);
  }
  GetSterilizerLodedItems(ValidateFor: number, barCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/getSterilizerLodedItems?ValidateFor=" + ValidateFor + "&BarCode=" + barCode);
  }
  SaveUnloadSterilizerData(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/saveUnloadSterilizerData", formdata);
  }
  ValidateCart(barCode: string, isStorageTrolley: boolean = false): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/validateCart?BarCode=" + barCode + "&isStorageTrolley=" + isStorageTrolley);
  }
  GetSetContent(labelCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/getSetContent?labelCode=" + labelCode);
  }
  GetSetAsseblyForAlter(labelCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/getSetAsseblyForAlter?labelCode=" + labelCode);
  }

  //BI Monitoring
  GetLotNumbers(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/GetLotNumbers");
  }
  GetBIIncubations(currentDate): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/getBIIncubations?currentDate=" + currentDate);
  }
  SaveBIIncubationData(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/saveBIIncubationData", formdata);
  }
  //Recall Lot
  GetRecallLotDetails(ValidateFor: number, lotNumber: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/getRecallLotDetails?ValidateFor=" + ValidateFor + "&lotNumber=" + lotNumber);
  }
  SaveTriggerRecallData(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/saveTriggerRecallData", formdata);
  }
  GetRecallLotReport(value): any {
    debugger;
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/getRecallLotReport?RecallDateFrom=${value.RecallDateFrom}&RecallDateTo=${value.RecallDateTo}&RecallReq=${value.RecallReq}&RecallInitator=${value.RecallInitator}&BiLotNumber=${value.BiLotNumber}&LotNumber=${value.LotNumber}&Page=${value.Page}&PageSize=${value.PageSize}`);
  }
  GetRecallTriggerByLotNumber(lotNumber): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/getRecallTriggerByLotNumber?lotNumber=" + lotNumber);
  }
  // Cleaning
  getItemOneSourceIFUURL(itemId: number, inventoryType: number = 1): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetItemOneSourceIFUURL?itemId=${itemId}&inventoryType=${inventoryType}`);
  }
  getItemDeconDetails(itemId: number, inventoryType: number = 1): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/getItemDeconDetails?itemId=${itemId}&inventoryType=${inventoryType}`);
  }
  SaveCleaningData(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/saveCleaningData", formdata);
  }
  //

  constructor(private httpService: HttpDataService) { }
  GetOperaoterBarcode(barcode): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/operatorscan?barcode=" + barcode);
  }
  GetMachineBarcode(barcode): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/machinescan?barcode=" + barcode);
  }
  GetConfiguration(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/Getcssdconfiguration");
  }
  VarifyInstrument(setbarcode: any, instrumentbarCode: any, id: any, instrumentId?: any): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/varifysetinstrument?SetId=" + id + "&SetBarcode=" + setbarcode + "&InstrumentBarCode=" + instrumentbarCode)
  }
  GetLotNumber(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/getnextlotnumber");
  }
  GetEquipmentLoging(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/EquipmentLogging_GetMachinesList");
  }
  SaveSterilizeProcess(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/sterilizationprocessinsert", formdata);

  }
  Uploadfile(file) {
    return <Observable<ResponseModel>>this.httpService.PostData("/home/uploadfile", file);
  }

  SaveLonerItems(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/SaveLonerItems", formdata);
  }
  // Dashboard

  getCSSDDashboardData(ValidateFor: number, barCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/GetDashBoardData?validateFor=" + ValidateFor + "&barCode=" + barCode);
  }
  GetDashBoardItemsDetail(departmentId: number, barCode: string, pageNo: number, pageLimit: number): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetDashBoardItemsDetail?departmentId=${departmentId}&barCode=${barCode}&PageNo=${pageNo}&PageSize=${pageLimit}`);
  }
  GetItemDepartmentId(itemType: number, id: number, barCode: string = ""): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetItemDepartmentId?itemType=${itemType}&id=${id}&barCode=${barCode}`);
  }
  GetItemsStatus(statusId: number=0): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetItemsStatus?statusId=${statusId}`);
  }
  getItemsFigureForDashboard(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/cssd/GetItemsFigureForDashboard");
  }

  //Storage Trolley
  GetActiveStorageTrolleys(): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetActiveStorageTrolleys`);
  }
  GetActiveStorageTrolleyItems(trolleyId: string = ""): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetActiveStorageTrolleyItems?trolleyId=${trolleyId}`);
  }
  //
  itemTimeAnalysisReport(itemId: string, fromDate: string, toDate: string, pageNo: number, pageLimit: number): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/itemTimeAnalysisReport?ItemId=${itemId}&FromDate=${fromDate}&ToDate=${toDate}&PageNo=${pageNo}&PageSize=${pageLimit}`);
  }
  BIMonitoringDetailsReport(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/BIMonitoringDetailsReport?lotNumber=${filterValues.lotNumber}&biLotNumber=${filterValues.biLotNumber}&FromDate=${filterValues.fromDate}&ToDate=${filterValues.toDate}&machineId=${filterValues.machineId}`);
  }
  InstrumentUsageCountReport(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/InstrumentUsageCountReport?ItemId=${filterValues.search}&DepartmentId=${filterValues.department}&SpecificationId=${filterValues.specification}`);
  }
  InstrumentUsageDetailReport(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/InstrumentUsageDetailReport?ItemId=${filterValues.search}&FromDate=${filterValues.fromDate}&ToDate=${filterValues.toDate}`);
  }
  DecontaminationDetailsReport(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/DecontaminationDetailsReport?ItemId=${filterValues.search}&FromDate=${filterValues.fromDate}&ToDate=${filterValues.toDate}&Department=${filterValues.department}&ItemCleanedBy=${filterValues.itemCleanedBy}`);
  }

  //Connected CSSD
  GetHospitals(onlyCurrentHospital = false): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetHospitals?onlyCurrentHospital=${onlyCurrentHospital}`);
  }
  GetItemsForCentralInventoryFromAllHospitals(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetItemsForCentralInventoryFromAllHospitals?InventoryType=${filterValues.InventoryType}&DepartmentId=${filterValues.DepartmentId}&CurrentStatus=${filterValues.CurrentStatus}&HospitalCode=${filterValues.HospitalCode}&ItemId=${filterValues.ItemId}&PageNo=${filterValues.PageNo}&PageSize=${filterValues.PageSize}`);
  }
  GetConnectedCSSDRequestedItems(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetConnectedCSSDRequestedItems?RequestType=${filterValues.RequestType}&CurrentStatus=${filterValues.CurrentStatus}&HospitalCode=${filterValues.HospitalCode}&ItemId=${filterValues.ItemId}&PageNo=${filterValues.PageNo}&PageSize=${filterValues.PageSize}`);
  }

  SaveRequestedItem(jsonData): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/SaveRequestedItem?JsonData=${jsonData}`);
  }
  AcceptRequestedItem(AcceptRequestedData): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/AcceptRequestedItem?RequestId=${AcceptRequestedData.RequestId}&ItemId=${AcceptRequestedData.ItemId}&ItemTypeId=${AcceptRequestedData.ItemTypeId}&Status=${AcceptRequestedData.Status}&Comment=${AcceptRequestedData.Comment}&IndividualItemsJson=${AcceptRequestedData.IndividualItemsJson}`);
  }
  ChangeRequestedItemsStatus(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/ChangeRequestedItemsStatus?RequestId=${filterValues.RequestId}&Status=${filterValues.Status}&HospitalCode=${filterValues.HospitalCode}&ItemId=${filterValues.ItemId}&Comment=${filterValues.Comment}`);
  }

  GetReceivedItemsParentHospitalDetails(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetReceivedItemsParentHospitalDetails?ItemId=${filterValues.ItemId}&ItemBarCode=${filterValues.ItemBarCode}&ItemTypeId=${filterValues.ItemTypeId}`);
  }
  GetIndividualInstrumentDetailsForReceivedItems(InstrumentId): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetIndividualInstrumentDetailsForReceivedItems?InstrumentId=${InstrumentId}`);
  }

  GetTransfredItemsReport(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetTransfredItemsReport?InventoryType=${filterValues.InventoryType}&CurrentStatus=${filterValues.CurrentStatus}&HospitalCode=${filterValues.HospitalCode}&ItemId=${filterValues.ItemId}&PageNo=${filterValues.PageNo}&PageSize=${filterValues.PageSize}&Status=${filterValues.Status}`);
  }

  ConnectedCSSD_GetRequestLog(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetRequestLog?FromDate=${filterValues.FromDate}&ToDate=${filterValues.ToDate}&RequestBy=${filterValues.RequestedBy}&RequestFrom=${filterValues.RequestedFrom}&CurrentStatus=${filterValues.CurrentStatus}&PageNo=${filterValues.PageNo}&PageSize=${filterValues.PageSize}`);
  }
  EquipmentLogging_GetSterilizationCycleResult(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/EquipmentLogging_GetSterilizationCycleResult?ResultId=${filterValues.ResultId}&LotNumber=${filterValues.LotNumber}&MachineId=${filterValues.MachineId}`);
  }
  GetLoadedItemsInWasherDisinfection(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetLoadedItemsInWasherDisinfection?MachineBarcode=${filterValues.MachineBarcode}&FromDate=${filterValues.FromDate}&ToDate=${filterValues.ToDate}&IsCurrentLoad=${filterValues.IsCurrentLoad}&BatchNumber=${filterValues.BatchNumber}`);
  }

  GetWasherDisinfectionLoadHistory(filterValues): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetWasherDisinfectionLoadHistory?MachineBarcode=${filterValues.MachineBarcode}&FromDate=${filterValues.FromDate}&ToDate=${filterValues.ToDate}`);
  }
  GetCaseCartItems(): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/orscheduler/GetCaseCartForORScheduler`);
  }
  GetBiIncubationresults(id): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetBIIncubationResult?biLogId=` + id);
  }
  SaveOutSourcingSets(formdata): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/cssd/SaveOutSourcingSets", formdata);
  }
  GetOutSourcingSets(searchParams, pageNo: number, pageLimit: number): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/GetOutSourcingSets?Id=${searchParams.Id}&BarCode=${searchParams.BarCode}&VendorName=${searchParams.VendorName}&ItemName=${searchParams.ItemName}&ItemType=${searchParams.ItemType}&Department=${searchParams.Department}&Customer=${searchParams.Customer}&PageNo=${pageNo}&PageSize=${pageLimit}`);
  }
  SaveOutSourcingSetSterilizationDetails(setId: number): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/cssd/SaveOutSourcingSetSterilizationDetails?setId=${setId}`);
  }
}

