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
import { ImageType } from '../../../../../Models/ImageType';
import { DATE } from 'ngx-bootstrap/chronos/units/constants';
@Component({
  selector: 'app-machineoperator',
  templateUrl: './machineoperator.component.html',
  styleUrls: ['./machineoperator.component.css']
})
export class MachineoperatorComponent implements OnInit {
  machineId: any = '';
  machineoperatorlist: any = [];
  machineoperatorform: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  OperatorId: any = '';
  SearchString: string = "";
  pageNo: number = 1;
  machinelist: any[];
  operatorlist: any;
  downloadUrl: string;
  Name: string;
  errormsg: string;
  machineoperatorHeadlist: any = null;
  selectedId: any;
  pdfUrl: string;
  reportname: any = "SerializedLotNumberReport";
  type: any;
  constructor(private route: ActivatedRoute, private machineservice: MachineService, private formBuilder: FormBuilder
    , private alert: CommonAlertService, private datepipe: DatePipe, private loader: NgxSpinnerService, private router: Router,
    private userservice: UserService, private location: Location, private homeService: HomeService) { }

  ngOnInit() {

    this.loadForm();
    this.GetAllMachine()
    this.GetAllOperator();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue' });

    this.route.queryParams.subscribe(params => {
      if (params["machineId"]! + undefined) {
        this.machineId = params["machineId"];
        this.machineoperatorform.get('from').setValue('');
      }
      if (params["operatorId"]! + undefined) {
        this.OperatorId = params["operatorId"];
        this.machineoperatorform.get('from').setValue('');

      }

      if ((this.machineId != "" && this.machineId != null) || (this.OperatorId != "" && this.OperatorId != null)) {
        this.GetMachineOperators();
        this.GetMachineOperatorsHead();
      }
      else {
        this.machineoperatorform.get('from').setValue('');

        this.GetMachineOperatorsHead();
        this.GetMachineOperators();
      }
    });
  }
  loadForm(): any {
    this.machineoperatorform = this.formBuilder.group({
      from: [new Date()],
      to: [''],
      operatorid: ["0"],
      id: ["0"]

    })
  }
  GoToMachineLotNumber(lotnumber, loadedon) {
    this.router.navigateByUrl('/private/lotnumber')
    this.router.navigateByUrl('/private/lotnumber?lotnumber=' + lotnumber + '&lodedon=' + loadedon);
  }
  GoToSteriliazationProcess(steriliazation) {
    this.router.navigateByUrl('/private/sterilizationinfo')
    this.router.navigateByUrl('/private/sterilizationinfo?steriliazationid=' + steriliazation);
  }
  filterByMachine(machineid) {

    this.machineId = machineid;
    this.GetMachineOperators();
  }
  filterByOperator(operatorid) {
    this.OperatorId = operatorid;
    this.GetMachineOperators();
  }
  GetMachineOperators() {

    var value = this.machineoperatorform.value;
    this.loader.show()
    value.from = value.from == null || value.from == '' ? '' : this.datepipe.transform(value.from, this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to == null || value.to == '' ? '' : this.datepipe.transform(value.to, this.homeService.SystemDateFormats.serverDateFormat);
    value.id = value.id == "0" ? this.machineId : value.id;


    value.operatorid = value.operatorid == "0" ? this.OperatorId : value.operatorid;
    this.machineservice.getMachineOperatorList(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        if (value.id != "0" && value.id != "" && value.id != null) {
          this.type = "1";
        }
        if (value.operatorid != "0" && value.operatorid != "" && value.operatorid != null) {
          this.type = "2";
        }
        if ((value.id == "0" && value.operatorid == "0") || (value.id == "" && value.operatorid == "") || (value.id == null && value.operatorid == null)) {
          this.type = "3";

        }

        this.downloadUrl = "/machines/machineoperatorxlsx?id=" + value.id + "&operatorid=" + value.operatorid + "&from=" + value.from + "&to=" + value.to + "&type=" + this.type;
        this.pdfUrl = "home/MachineOperatorReport?id=" + value.id + "&operatorid=" + value.operatorid + "&from=" + value.from + "&to=" + value.to + "&type=" + this.type;

        //this.machineservice.getLotnumberdate(resp.data.loadedOn);

        this.machineoperatorlist = resp.data;
        //console.log(this.machineoperatorlist);

      }
      else {
        this.machineoperatorlist = [];
      }
    })
  }
  GetOperatordetail(id: any) {
    if (id != null && id > 0) {
      if (this.operatorlist.find(x => x.id == id)) {
        this.Name = this.operatorlist.find(x => x.id == id).id;
        this.machineoperatorform.get('operatorid').setValue(this.Name)
      }
      this.GetMachineOperators();
    }
  }
  GetAllMachine() {

    this.machineservice.GetMachines().subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.machinelist = resp.data;

        if (this.machineId != null) {
          this.selectedId = this.machinelist.find(x => x.id == this.machineId).id;
          this.machineoperatorform.get('id').setValue(this.selectedId);
          this.reportname = "SerializedMachineLotNumberReport"
        }
      }
      else {
        this.machinelist = [];
      }
    })
  }

  GetAllOperator() {
    this.userservice.GetOperaters().subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        //this.machineservice.getLotnumberdate(resp.data.loadedOn);

        this.operatorlist = resp.data;
        console.log(this.operatorlist);
        if (this.OperatorId != null) {
          if (this.operatorlist.find(x => x.id == this.OperatorId)) {
            this.Name = this.operatorlist.find(x => x.id == this.OperatorId).id;
            this.machineoperatorform.get('operatorid').setValue(this.Name)
          }
          this.reportname = "SerializedOperatorLotNumberReport"

          // console.log(this.Name)

        }
        // console.log(this.operatorlist);

      }
      else {
        this.operatorlist = [];
      }
    })
  }
  Search() {

    var value = this.machineoperatorform.value;
    if ((value.from == null || value.from == '') && (value.to != null && value.to != '')) {
      this.alert.ShowErrorAlert('Please Select From Date first');
      this.machineoperatorform.get('to').setValue('');
    }
    if (new Date(value.to) < new Date(value.from)) {
      if (value.to == null || value.to == "") {
        this.GetMachineOperators();
      }
      else {
        this.errormsg = "To date should be Greater than From date";

      }
    }
    else {
      this.GetMachineOperators();
    }



  }
  Back() {
    this.location.back()
  }
  GetMachineOperatorsHead() {
    var value = this.machineoperatorform.value;
    this.loader.show()

    value.id = value.id == "0" ? this.machineId : value.id;


    value.operatorid = value.operatorid == "0" ? this.OperatorId : value.operatorid;
    this.machineservice.getMachineOperatorHeadList(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {


        this.machineoperatorHeadlist = resp.data;
        console.log(this.machineoperatorHeadlist);

      }
      else {
        this.machineoperatorHeadlist = null;
      }
    })
  }
  showResult(fileName, resultType, lotNumber) {
    if (resultType == 1) {
      this.downloadResultPicture(fileName);
    }
    else if (resultType == 2) {
      alert('test');
      this.downloadResultPicture(fileName);
    }
  }
  downloadResultPicture(imageName): any {
    this.homeService.showImageInNewTab(ImageType.UnloadSterlizationResult, imageName);
  }
}
