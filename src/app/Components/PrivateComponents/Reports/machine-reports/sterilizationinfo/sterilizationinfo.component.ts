import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MachineService } from '../../../../../Services/machine.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../../Models/response-model';
import { Location } from '@angular/common';
import { HomeService } from '../../../../../Services/home.service';
@Component({
  selector: 'app-sterilizationinfo',
  templateUrl: './sterilizationinfo.component.html',
  styleUrls: ['./sterilizationinfo.component.css']
})
export class SterilizationinfoComponent implements OnInit {
  steriliazationId: any;
  Getsterilizationinfo: any = {};
  Getsterilizationlist: any=null;
  downloadUrl: string;
  pdfUrl: string;
  constructor(private route: ActivatedRoute, private machineservice: MachineService, 
    private loader: NgxSpinnerService, private router: Router,private location:Location, private homeService : HomeService
   ) { }

  ngOnInit() {

    this.route.queryParams.subscribe(params => {
      this.steriliazationId = params["steriliazationid"];

      if (this.steriliazationId != "" && this.steriliazationId != null) {
        this.Getsterilizationinfos();


      }
    });
    this.downloadUrl = "/machines/sterilizationxlsx?sterilizationdetail="+ this.steriliazationId;
    this.pdfUrl = "home/GetSterilizationdDetail?sterilizationdetail="+ this.steriliazationId;


  }
  seriallizeddetail(itemBarCode)
  {
    this.router.navigateByUrl('/private/serializediteminfo')
    this.router.navigateByUrl('/private/serializediteminfo?itembarcode=' +itemBarCode+"&steriliazationid="+this.steriliazationId);
  }
  GoToMachineLotNumber(lotnumber, sterilizedOn) {
    
    // this.router.navigateByUrl('/private/lotnumber')
    this.router.navigateByUrl('/private/lotnumber?lotnumber=' + lotnumber + '&lodedon=' + sterilizedOn);
  }
  Getsterilizationinfos() {
    this.loader.show()
    this.machineservice.getSterilization(this.steriliazationId).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {

        this.Getsterilizationinfo = resp.data;
        this.Getsterilizationdetail() ;
        console.log(this.Getsterilizationinfo);

      }
      else {
        this.Getsterilizationinfo = [];
      }
    })
  }
  Getsterilizationdetail() {
    this.loader.show()
    this.machineservice.getSterilizationdetail(this.steriliazationId).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {

        this.Getsterilizationlist = resp.data;
        console.log(this.Getsterilizationlist);

      }
      else {
        this.Getsterilizationlist = null;
      }
    })
  }
  
  Back()
{
  this.location.back()
  // this.router.navigateByUrl("/private/machineoperator")
}

}
