import { Component, OnInit, Input } from '@angular/core';
import { HomeService } from '../../../Services/home.service';
import { DatePipe } from '@angular/common';
import { Status } from '../../../Models/response-model';
import { environment } from '../../../../environments/environment';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-file-export',
  templateUrl: './file-export.component.html',
  styleUrls: ['./file-export.component.css']
})
export class FileExportComponent implements OnInit {
  @Input('url') url :string;
  @Input('pdfUrl') pdfUrl :string;
  @Input('filename') filename :string;
  printerName: any;
  baseurl: string;
  reportBaseUrlExport: any =  environment.reportBaseUrlExport;
  constructor(private  homeService: HomeService, private datePipe: DatePipe, private loader : NgxSpinnerService) { }

  ngOnInit() {
    this.homeService.getPrinterName('','').subscribe(resp=>{
      if(resp.status==Status.Success){
        this.printerName = resp.data;
      }
    })
  }
  ExportASXL(){
    this.loader.show();
    this.homeService.DownloadFileXl(this.url).subscribe(resp=>{
    this.loader.hide();

      debugger;
      const blob = new Blob([resp], { type: 'application/vnd.ms-excel'  });
        
     const fileName: string = this.filename+ this.datePipe.transform(new Date,'dd_MM_yyyy_HH_mm_ss') + ".xls";
    const objectUrl: string = URL.createObjectURL(blob);
    const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;

    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();        


    })
  }
 
  ExportASPDF(){
    
    this.loader.show();
    debugger;
    this.homeService.DownloadFilePdf(this.pdfUrl).subscribe(resp=>{
    this.loader.hide();

      debugger;
      const blob = new Blob([resp], { type: 'application/pdf' });
        
     const fileName: string = this.filename+ this.datePipe.transform(new Date,'dd_MM_yyyy_HH_mm_ss') + ".pdf";
    const objectUrl: string = URL.createObjectURL(blob);
    const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;

    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();        


    })
  }
  Print(){
    let replacedurl = this.pdfUrl.replace(/\&+/g, '[np]').replace(/\=+/g, '[op]');
    let url =  "instrutrackapp:ptype=2&printer="+this.printerName.replace(/\s+/g, '%20')+"&address="+ this.reportBaseUrlExport + replacedurl;
    window.open(url,"_blank");
  }
}
