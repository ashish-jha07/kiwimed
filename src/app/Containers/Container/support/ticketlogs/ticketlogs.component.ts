import { Component, OnInit, Input } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { Router, ActivatedRoute } from '@angular/router';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { Status } from '../../../../Models/response-model';
import { TicketService } from '../../../../Services/ticket.service';
import { HomeService } from '../../../../Services/home.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';

@Component({
  selector: 'app-ticketlogs',
  templateUrl: './ticketlogs.component.html',
  styleUrls: ['./ticketlogs.component.css']
})
export class TicketLogComponent implements OnInit {
  ticketId: number = 0;
  ticketData: any;
  ticketsHistory: any = [];

  constructor(
    private ticketsService: TicketService,
    private alert: CommonAlertService,
    private activeRoute: ActivatedRoute,
    private router: Router, ) {
  }

  ngOnInit() {
    let routeparams: any = this.activeRoute.snapshot.queryParamMap;
    this.ticketId = routeparams.params.id;
    this.getTicketData();
    this.getTicketsHistory();
  }

  getTicketsHistory(): any {
    //this.loader.show();
    this.ticketsService.GetTicketHistory(this.ticketId).subscribe(resp => {
      //this.loader.hide();
      if (resp.status == Status.Success) {
        this.ticketsHistory = resp.data;
        for (var i = 0; i < this.ticketsHistory.length; i++) {
          this.ticketsHistory[i].attachmentsArr = this.ticketsHistory[i].attachments.split('&&%%')
        }
      }
      else {
        this.ticketsHistory = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }
  getTicketData(): any {
    //this.loader.show();
    this.ticketsService.GetTicketRecordById(this.ticketId).subscribe(resp => {
      //this.loader.hide();
      if (resp.status == Status.Success) {
        this.ticketData = resp.data;
      }
      else {
        this.ticketData = null;
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }


  OnSearch() {
    this.getTicketsHistory();
  }

  downloadAttachment(fileName) {
    //this.loader.show();
    this.ticketsService.DownloadFile(fileName).subscribe(resp => {
      // this.loader.hide();

      const blob = new Blob([resp], { type: 'image/png' });

      const objectUrl: string = URL.createObjectURL(blob);
      const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;

      a.href = objectUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();


    })
  }

}
