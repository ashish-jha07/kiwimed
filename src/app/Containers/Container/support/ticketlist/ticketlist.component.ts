import { Component, OnInit, Input, ChangeDetectorRef, ElementRef, ViewChild } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { Router, ActivatedRoute } from '@angular/router';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { Status } from '../../../../Models/response-model';
import { TicketService } from '../../../../Services/ticket.service';
import { HomeService } from '../../../../Services/home.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { BsModalService, BsModalRef, ModalDirective } from 'ngx-bootstrap/modal';
import { combineLatest, Subscription } from 'rxjs';
import { DatePipe, formatDate } from '@angular/common';
import { TimePickComponent } from '../../../../Components/PrivateComponents/time-pick/time-pick.component';


@Component({
  selector: 'app-ticketlist',
  templateUrl: './ticketlist.component.html',
  styleUrls: ['./ticketlist.component.css']
})
export class TicketListComponent implements OnInit {
  @ViewChild('datePicker') datePicker: ElementRef;
  ticketlist:any [] = [];/*Categorymodel[] = [];*/
  ticketStatusList: any = [];
  search = "";
  ticketRequester = "";
  ticketDate:Date;
  ticketStatus = 0;
  pageno: number = 1;

  loading = false;
  total; //total no of records
  limit = 10;//Item Per page
  UserPermision: any;

  madPurchaseDate: Date = new Date();
  bsTimePickedModal: BsModalRef;
  subscriptionTimePicker: any[] = [];
  bsdatepickerConfig: { containerClass: string; };
  UserPermisionButton:any;
  constructor(private route: Router, private loader: NgxSpinnerService, private fn: SingltonserviceService, private ticketService: TicketService,
    private homeService: HomeService, private alertservice: CommonAlertService, private modalService: BsModalService, private datepipe: DatePipe, private changeDetection: ChangeDetectorRef,) {
    // this.UserPermision = fn.GetObjectByName('Ticket');
    this.UserPermisionButton=fn.GetObjectByMenuName('Ticketing');
  }

  ngOnInit() {
    this.LoadAllTickets();
    this.getTicketStatus();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue' });
  }

  Search() {
    this.pageno = 1;
    this.LoadAllTickets();
  }

  LoadAllTickets() {
    this.loader.show();
    var date: string = "";
    if (this.ticketDate) {
      date=this.transformDate(this.ticketDate)
    }
    this.ticketService.GetAllTickets(this.search, this.ticketRequester, date, this.ticketStatus, this.pageno, this.limit).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.ticketlist = resp.data.list;
        this.total = resp.data.totalCount;
      }
      this.loader.hide();
    })
  }

  getTicketStatus(): any {
    this.ticketService.GetTicketStatus().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.ticketStatusList = resp.data;
      }
      else {
        this.ticketStatusList = [];
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }

  OnDateChange() {

  }
  SetpageNO(pageno) {
    this.pageno = pageno;
    this.LoadAllTickets();
  }
  goToPage(n: number): void {
    console.log(n);
    this.pageno = n;
    this.LoadAllTickets();
  }

  onNext(): void {
    this.pageno++;
    this.LoadAllTickets();
  }

  onPrev(): void {
    this.pageno--;
    this.LoadAllTickets()
  }

  UpdateTicket(id) {
    if(this.UserPermisionButton && this.UserPermisionButton.isEdit)
    this.route.navigateByUrl('/private/editticket?id=' + id);
  }

  TicketLog(id) {
    if(this.UserPermisionButton && this.UserPermisionButton.isView)
    this.route.navigateByUrl('/private/ticketlogs?id=' + id);
  }
  onValueChange() {
   
  }
  transformDate(date) {
    return this.datepipe.transform(date, 'yyyy-MM-dd'); //whatever format you need. 
  }
}
