import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MachineService } from '../../../../../Services/machine.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../../Models/response-model';
import { Location } from '@angular/common';
import { HomeService } from '../../../../../Services/home.service';
@Component({
  selector: 'app-serializediteminfo',
  templateUrl: './serializediteminfo.component.html',
  styleUrls: ['./serializediteminfo.component.css']
})
export class SerializediteminfoComponent implements OnInit {
  downloadUrl: string;
  Itembarcode: any;
  steriliazationid: any;
  GetsetItemdetailinfo: any=[];
  GetsetItemdetail: any[]=null;
  pdfUrl: string;
  constructor(private route:ActivatedRoute,private machineservice:MachineService,private loader:NgxSpinnerService,
    private router:Router,private location:Location,private homeService : HomeService) { }
    ngOnInit() {
    this.route.queryParams.subscribe(params => {
      // this.Lotnumber = params["lotnumber"];
      // this.Loadedon = params["lodedon"];      
      if(params["itembarcode"]!=undefined){
        this.Itembarcode = params["itembarcode"];
      }
      if(params["steriliazationid"]!=undefined){
        this.steriliazationid = params["steriliazationid"];
      } 
      if(this.Itembarcode!="" && this.Itembarcode !=null){   
            this.GetssetItemfos();
      }
  });
  }
  GetssetItemfos(){   
      this.loader.show()
      this.machineservice.getSetIteminfo(this.Itembarcode,this.steriliazationid).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.downloadUrl = "/machines/Getsetiteminfoxlsx?itembarcode=" + this.Itembarcode+"&sterilized="+this.steriliazationid;
        this.pdfUrl = "home/SerializedSetReport?itembarcode=" + this.Itembarcode+"&sterilized="+this.steriliazationid;
        this. GetssetItemDetail();
        this.GetsetItemdetailinfo = resp.data;
        //console.log(this.GetsetItemdetailinfo);     
      }
      else {
        this.GetsetItemdetailinfo = [];
      }
    })
  }
  GetssetItemDetail() {    
    this.loader.show()
    this.machineservice.getSetItemDetail(this.Itembarcode,this.steriliazationid).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {        
        this.GetsetItemdetail = resp.data;
        console.log(this.GetsetItemdetail);      
      }
      else {
        this.GetsetItemdetail =null;
      }
    })
  }
  Back()
  {
    this.location.back();
  }
}
