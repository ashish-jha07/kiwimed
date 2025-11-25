import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';

@Injectable({
  providedIn: 'root'
})
export class MachineService {

  constructor(private httpService: HttpDataService) { }

  GetAllMachines(search: string, pno) {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getall?search=" + search + "&pno=" + pno);
  }
  GetMachines() {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getallmachine");
  }

  Addmachine(machinedata) {
    return <Observable<ResponseModel>>this.httpService.PostData("/machines/add", machinedata);
  }

  GetMachineStatus() {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getmachinestatus");
  }
  GetMachineById(machineId: any): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getmachinebyid?id=" + machineId);

  }
  GetVendors() {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getvendors");

  }
  GetMachineMaintenanceDate(machineId: any): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getmachinemaintenancelog?id=" + machineId);

  }
  GetMachineEditDate(Id: any): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getmachinemaintenanceedit?id=" + Id);

  }
  UpdateMachine(value: any): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/machines/update", value);
  }

  AddNewSchedule(value): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/machines/AddMaintenanceSchedule", value);
  }
  EditSchedule(value): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/machines/EditMaintenanceSchedule", value);
  }

  deleteMachine(machineId: any): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/deletemachine?id=" + machineId);
  }

  getAllMachineList(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getMachineList?spec=" + value.spec + "&status=" + value.status + "&search=" + value.search);
  }
  getAllMachinePerformanceList(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getMachineperformanceList?spec=" + value.spec + "&status=" + value.status + "&search=" + value.search+"&vendorname="+value.vendorname);
  }
    getMachineOperatorList(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getmachineoperator?id=" + value.id + "&operatorid=" + value.operatorid + "&from=" + value.from + "&to=" + value.to);
  }
  getMachineOperatorHeadList(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getmachineoperatorhead?id=" + value.id + "&operatorid=" + value.operatorid);
  }
  getAutoclavemachineList(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getautoclavemachine?id=" + value.id + "&from=" + value.from + "&to=" + value.to);
  }
  getAutoclavemachinedetail(machineid) {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/machineautoclavedetailinfo?id=" +machineid);
  }
  getMachineStatusList(value) {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getmachinestatuslist?id=" + value.id + "&from=" + value.from + "&to=" + value.to);
  }
  getMachinenextppmDateList(value) {

    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getmachinenextppmdate?id=" + value.id + "&from=" + value.from + "&to=" + value.to + "&ppmdate=" + value.ppmdate);
  }
  getSterilization(sterilization) {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/sterilization?sterilization=" + sterilization);
  }
  getSterilizationdetail(sterilization) {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/sterilizationinfodetail?sterilizationdetail=" + sterilization);
  }
  getLotnumber(lotnumber,loadedon)
  {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getlotnumber?lotnumber=" + lotnumber+"&loadedon="+loadedon);
  }
  getLotnumberdetail(lotnumber,loadedon)
  {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getlotnumberdetail?lotnumber=" + lotnumber+"&sterilizedon="+loadedon);
  }
  getSetIteminfo(Itembarcode,steriliazationid)
  {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getsetitemdetailinfo?itembarcode=" + Itembarcode+"&sterilized="+steriliazationid);
  }
  getSetItemDetail(Itembarcode,steriliazationid)
  {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getsetitemdetaillist?itembarcode=" + Itembarcode+"&sterilized="+steriliazationid);
  }
  getMachineTypes() {
    return <Observable<ResponseModel>>this.httpService.GetData("/machines/getMachineTypes");
  }
  getLotnumberdate(value)
  {
      return value;
  }
  DownloadFileXl(search) {
    return <Observable<Blob>>this.httpService.DownloadFileXL("/machines/machinelistreportxlsx?search="+search);
  }
  CheckMachine(machine: any): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/machines/getmachine?machine="+machine);
     
   }
   
}

