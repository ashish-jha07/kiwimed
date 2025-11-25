import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  constructor(private httpService: HttpDataService) { }
  
  GetAllTicketTypes() {
    return <Observable<ResponseModel>>this.httpService.GetDataAdmin("/ticket/gettickettypes");
  }

  GetDepartments() {
    return <Observable<ResponseModel>>this.httpService.GetDataAdmin("/ticket/getdepartments");
  }

  SaveTicket(ticket): any {
    return <Observable<ResponseModel>>this.httpService.PostDataAdmin("/ticket/saveTicket", ticket);
  }

  UpdateTicket(ticket): any {
    return <Observable<ResponseModel>>this.httpService.PostDataAdmin("/ticket/saveTicketCommentLog", ticket);
  }

  GetAllTickets(Keyword: string, TicketRequester: string, TicketDate: string, TicketStatus:number, pageNo: number, pageLimit: number): any {
    return <Observable<ResponseModel>>this.httpService.GetDataAdmin(`/ticket/getTicketsList?Keyword=${Keyword}&TicketRequester=${TicketRequester}&TicketDate=${TicketDate}&TicketStatus=${TicketStatus}&PageNo=${pageNo}&PageSize=${pageLimit}`);
  }

  GetTicketStatus(): any {
    return <Observable<ResponseModel>>this.httpService.GetDataAdmin("/ticket/getticketstatus");
  }

  GetTicketRecordById(ticketId: number): any {
    return <Observable<ResponseModel>>this.httpService.GetDataAdmin("/ticket/getticket/" + ticketId);
  }
  GetTicketHistory(ticketId: number): any {
    return <Observable<ResponseModel>>this.httpService.GetDataAdmin("/ticket/getTicketCommentLog?ticketId=" + ticketId);
  }
  DownloadFile(fileName) {
    return <Observable<Blob>>this.httpService.DownloadFileFromAdmin(fileName);
  }
}
