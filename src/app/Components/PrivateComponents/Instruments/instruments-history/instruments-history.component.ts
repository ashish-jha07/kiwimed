import { Component, OnInit } from '@angular/core';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { BsModalRef } from 'ngx-bootstrap';
import { HomeService } from '../../../../Services/home.service';

@Component({
  selector: 'app-instruments-history',
  templateUrl: './instruments-history.component.html',
  styleUrls: ['./instruments-history.component.css']
})
export class InstrumentsHistoryComponent implements OnInit {
InstrumentId:any;
  StockLogList: any[]=[];
  
  constructor(private instrumentService: InstrumentService,private bsmodalRef: BsModalRef,private homeService:HomeService) { }

  ngOnInit() {
    this.getHistory();
  }

  getHistory(): any {
    this.instrumentService.GetStockHistory(this.InstrumentId).subscribe(resp=>{
      if(resp.status==Status.Success){
        this.StockLogList = resp.data
        this.getHistory();
      }
      else{
        this.StockLogList = [];
      }
    })
  }
  Cancel(){
    this.bsmodalRef.hide();
  }

}
