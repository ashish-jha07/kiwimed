import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MachineService } from '../../../../../Services/machine.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../../Models/response-model';
import { Location } from '@angular/common';
import { HomeService } from '../../../../../Services/home.service';
import { ImageType } from '../../../../../Models/ImageType';
@Component({
  selector: 'app-lotnumber',
  templateUrl: './lotnumber.component.html',
  styleUrls: ['./lotnumber.component.css']
})
export class LotnumberComponent implements OnInit {
  downloadUrl: string;
  Lotnumber: any;
  GetLotnumberinfo: any=[];
  Loadedon: any;
  GetLotnumberdetil: any = null;
  steriliazationid: any;
  pdfUrl: string;
  constructor(private route: ActivatedRoute, private machineservice: MachineService, private loader: NgxSpinnerService,
    private router: Router, private location: Location, private homeService: HomeService) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      // this.Lotnumber = params["lotnumber"];
      // this.Loadedon = params["lodedon"];
      if (params["lotnumber"] != undefined) {
        this.Lotnumber = params["lotnumber"];
      }
      if (params["lodedon"] != undefined) {
        this.Loadedon = params["lodedon"];
      }
      if (params["steriliazationid"] != undefined) {
        this.steriliazationid = params["steriliazationid"];
      }
      if (this.Lotnumber != "" && this.Lotnumber != null) {

        // this.GetMachineStatus()
        this.GetsLotnumbernfos();
        //  this.GetsLotNumberDetail();
      }
    });
    this.downloadUrl = "/machines/lotreportxlsx?lotnumber=" + this.Lotnumber + "&sterilizedon=" + this.Loadedon;
    this.pdfUrl = "home/GetLotNumberReport?lotnumber=" + this.Lotnumber + "&sterilizedon=" + this.Loadedon;
  }
  seriallizeddetail(itemBarCode, steriliazation) {
    this.router.navigateByUrl('/private/serializediteminfo')
    this.router.navigateByUrl('/private/serializediteminfo?itembarcode=' + itemBarCode + "&steriliazationid=" + steriliazation);
  }
  GoToSteriliazationProcess(steriliazation) {
    this.router.navigateByUrl('/private/sterilizationinfo')
    this.router.navigateByUrl('/private/sterilizationinfo?steriliazationid=' + steriliazation);
  }
  GetsLotnumbernfos() {
    this.loader.show()
    this.machineservice.getLotnumber(this.Lotnumber, this.Loadedon).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.GetsLotNumberDetail()
        this.GetLotnumberinfo = resp.data;
      //  console.log(this.GetLotnumberinfo)
      }
      else {
        this.GetLotnumberinfo = [];
      }
    })
  }
  GetsLotNumberDetail() {
    this.loader.show()
    this.machineservice.getLotnumberdetail(this.Lotnumber, this.Loadedon).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.GetLotnumberdetil = resp.data;     
      }
      else {
        this.GetLotnumberdetil = null;
      }
    })
  }
  Back() {
    this.location.back();
  }
  downloadResultPicture(imageName): any {
    this.homeService.showImageInNewTab(ImageType.UnloadSterlizationitemImage, imageName);
  }

}
