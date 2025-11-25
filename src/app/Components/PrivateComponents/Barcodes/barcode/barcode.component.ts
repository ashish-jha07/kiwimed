import { Component, OnInit, Input, NgZone } from '@angular/core';
import { HomeService } from '../../../../Services/home.service';
import { Status } from '../../../../Models/response-model';
import { DomSanitizer } from '@angular/platform-browser';
import { environment } from '../../../../../environments/environment';
@Component({
  selector: 'app-barcode',
  templateUrl: './barcode.component.html',
  styleUrls: ['./barcode.component.css']
})
export class BarcodeComponent implements OnInit {
@Input() barcode:string
@Input() specification:string
@Input() printername: string;
barcodeimg:string
public baseurl = environment.reportBaseUrlExport;
  constructor(private homeservice:HomeService,public domSanitizer: DomSanitizer,private zone: NgZone) { }
  ngOnInit() {
    this.zone.run(()=>{
      this.LoadBarcode();
    })
  }
  LoadBarcode(): any {
    if(this.barcode !=undefined){
      this.homeservice.GetBarcode(this.barcode).subscribe(resp=>{
        if(resp.status ==Status.Success){
          this.barcodeimg = resp.data;
        }
      })
    }
  }
  PrintBarCode() {
    debugger
    this.specification= this.specification==undefined?'':this.specification;
    let url = "instrutrackapp:type=3&ref="+this.barcode+"&spec="+this.specification+"&printer="+this.printername+""
    window.open(url+"&base="+this.baseurl+"","_self");
  }
}
