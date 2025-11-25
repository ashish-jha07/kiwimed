import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MachineService } from '../../../../../Services/machine.service';
import { Status } from '../../../../../Models/response-model';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { UserService } from '../../../../../Services/user.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../../Services/home.service';
@Component({
  selector: 'app-autoclavemachinereport',
  templateUrl: './autoclavemachinereport.component.html',
  styleUrls: ['./autoclavemachinereport.component.css']
})
export class AutoclavemachinereportComponent implements OnInit {
  downloadUrl: string;
  machineId: any;
  autoclavemachineform: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  autoclavelist: any;
  machineoperatorHeadlist: any=null;
  errormsg: string;
  pdfUrl: string;
  constructor(private route: ActivatedRoute, private machineservice: MachineService, private formBuilder: FormBuilder
    , private alert: CommonAlertService, private datepipe: DatePipe, private loader: NgxSpinnerService, private router: Router,
    private userservice: UserService,private location:Location,private homeService: HomeService) { }

  ngOnInit() {
    this.loadForm();
   
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });
    this.route.queryParams.subscribe(params => {
      if (params["machineId"]! + undefined) {
        this.machineId = params["machineId"];

      }
   
      if (this.machineId != "" && this.machineId != null)  {
       this.GetAutoclavemachine() ;
       this.GetMachineOperatorsHead();

      }
    });
  }
  loadForm(): any {
    this.autoclavemachineform = this.formBuilder.group({
      from: [''],
      to: [''],
      operatorid:["0"],
      id:["0"]
      
    })
   }
   GoTolotnumber(sterilizedon,lotnumber)
   {

    this.router.navigateByUrl('/private/lotnumber')
    this.router.navigateByUrl('/private/lotnumber?lodedon=' +sterilizedon+"&lotnumber="+lotnumber);
   }
   GoToMaintanance(){
    this.router.navigateByUrl('/private/nextppmdate')
    this.router.navigateByUrl('/private/nextppmdate?machineId=' +this.machineId);
   }
   GoToStatus()
   {
    this.router.navigateByUrl('/private/machinestatus')
    this.router.navigateByUrl('/private/machinestatus?machineId=' +this.machineId);
   }
   GetAutoclavemachine() {
    
    var value = this.autoclavemachineform.value;
    this.loader.show()
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);
    value.id=this.machineId;
    this.machineservice.getAutoclavemachineList(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.downloadUrl = "/machines/getautoclavemachinexlsx?id=" + value.id + "&from=" + value.from + "&to=" + value.to;

        this.pdfUrl = "home/GetAutoclaveMachineReport?id=" + value.id + "&from=" + value.from + "&to=" + value.to;

        //this.machineservice.getLotnumberdate(resp.data.loadedOn);
      
        this.autoclavelist = resp.data;
        console.log(this.autoclavelist);
      
      }
      else {
        this.autoclavelist = [];
      }
    })
  }
  GetMachineOperatorsHead() {
    debugger;
    var value = this.autoclavemachineform.value;
    this.loader.show()

    value.id = value.id == "0" ? this.machineId : value.id;
    value.operatorid ="0"

    //value.operatorid = value.operatorid == "0" ? this.OperatorId : value.operatorid;
    this.machineservice.getMachineOperatorHeadList(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        debugger;


        this.machineoperatorHeadlist = resp.data;
        console.log(this.autoclavemachineform);

      }
      else {
        this.machineoperatorHeadlist = null;
      }
    })
  }
  // GetAutoclavemachinedetail() {
  //   debugger;
  //   this.loader.show()
  //   this.machineservice.getAutoclavemachinedetail(this.machineId).subscribe(resp => {
  //     this.loader.hide();
  //     if (resp.status == Status.Success) {
  //       debugger;
  //       //this.machineservice.getLotnumberdate(resp.data.loadedOn);
      
  //       this.autoclavedetail = resp.data;
  //       console.log(this.autoclavedetail);
      
  //     }
  //     else {
  //       this.autoclavedetail =null;
  //     }
  //   })
  // }
  Search(){
    
    var value = this.autoclavemachineform.value;
    if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
      this.alert.ShowErrorAlert('Please Select From Date first');
      this.autoclavemachineform.get('to').setValue('');
    }
    if ((value.to) < (value.from)) {
      if(value.to==null || value.to=="")
      {
        this.GetAutoclavemachine();
      }
      else
      {
        this.errormsg = "To date should be less than From date";
  
      }     }
    else{
      this.GetAutoclavemachine();
    }
 
      
    
  }
  Back(){
    this.location.back()
   }

}
