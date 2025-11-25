import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { UserService } from '../../../../Services/user.service';
import { Status } from '../../../../Models/response-model';
import { Location } from '@angular/common';
import { FormGroup, FormBuilder } from '@angular/forms';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { DatePipe } from '@angular/common';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { ValueConverter } from '@angular/compiler/src/render3/view/template';
import { HomeService } from '../../../../Services/home.service';
import { TypeaheadMatch } from 'ngx-bootstrap/typeahead';
import { LocationTypeEnum } from '../../../../Helpers/common-enum';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';

@Component({
  selector: 'app-patientassoicationreport',
  templateUrl: './patientassoicationreport.component.html',
  styleUrls: ['./patientassoicationreport.component.css']
})
export class PatientassoicationreportComponent implements OnInit {
  patientMRNReportForm: FormGroup;
  patientmrnlist: any = [];
  downloadUrl: string;
  pdfUrl: string;
  Mrnno: string;
  AssociationId: string;
  associationitemHeaderlist: any = null;
  locationList: any[] = [];

  LocationId: any;
  errorMsg: string;
  selectedLocation: any;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private route: ActivatedRoute, private loader: NgxSpinnerService, private operatorservice: UserService,
    private router: Router, private formBuilder: FormBuilder, private alert: CommonAlertService, private datepipe: DatePipe
    , private location: Location, private patientasociationservice: PatientAssociationService, private homeService: HomeService) { }

  ngOnInit() {
    debugger;
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');


    this.getOTLocations()
    this.loadForm();
    this.LoadpatientMRnoDetail();
    this.GetAssociationitemdetailHeader();

  }
  loadForm(): any {
    this.patientMRNReportForm = this.formBuilder.group({

      from: [this.homeService.defaultFromDateForReports()],
      to: [this.homeService.defaultToDateForReports()],
      Location: ['0'],
      itemBarcode: [''],
      patientmrnno: ['']

    })
  }
  LoadpatientMRnoDetail(): any {
    this.loader.show();
    var value = this.patientMRNReportForm.value;
    value.from = value.from == null || value.from == '' ? '' : this.datepipe.transform(value.from, this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to == null || value.to == '' ? '' : this.datepipe.transform(value.to, this.homeService.SystemDateFormats.serverDateFormat);

    this.patientasociationservice.getPatientAssociationreportBySP(this.patientMRNReportForm.value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.downloadUrl = "/PatientAssociation/ExportPatientAssociationreportBySP?from=" + value.from + "&to=" + value.to +
          "&location=" + value.Location + "&itemBarcode=" + value.itemBarcode + "&mrnNo=" + value.patientmrnno + "&operatorId=1002";
        this.pdfUrl = "home/GetPatientMRNnoReportDetail?from=" + value.from + "&to=" + value.to +
          "&location=" + value.Location + "&itemBarcode=" + value.itemBarcode + "&mrnNo=" + value.patientmrnno;

        this.patientmrnlist = resp.data;
        console.log(this.patientmrnlist);

      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });

  }

  getOTLocations(): any {
    this.patientasociationservice.getAllLocationsForDropDown(LocationTypeEnum.OTRoom).subscribe(resp => {
      debugger;
      if (resp.status == Status.Success) {
        this.locationList = resp.data;
      }
      else {
        //this.alertService.ShowErrorAlert(resp.message);
      }
    })
  }


  onSelect(event: TypeaheadMatch): void {
    this.selectedLocation = event.item;
    if (this.selectedLocation != undefined && this.selectedLocation != "null" && this.selectedLocation != null) {
      this.LocationId = this.selectedLocation.id;

    }
  }
  GetAssociationitemdetailHeader() {
    debugger;
    this.loader.show()
    this.AssociationId = "0";
    var value = this.patientMRNReportForm.value;
    this.Mrnno = "123";
    this.operatorservice.AssociationitemHeader(this.Mrnno, this.AssociationId).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        debugger;


        this.associationitemHeaderlist = resp.data;
        console.log(this.associationitemHeaderlist);

      }
      else {
        this.associationitemHeaderlist = null;
      }
    })
  }
  patientmrnnodetail(associationid, itembarcode) {
    //this.router.navigateByUrl('/private/serializediteminfo')
    this.router.navigateByUrl('/private/patientitemreportdetil?itembarcode=' + itembarcode + "&associationid=" + associationid);
  }
  Search() {
    this.LoadpatientMRnoDetail();
    // this.GetAssociationitemdetailHeader();

  }
  Back() {
    this.location.back()
    // this.router.navigateByUrl("/private/machineoperator")
  }
  GoToMachineLotNumber(lotnumber, loadedon) {
    this.router.navigateByUrl('/private/lotnumber')
    this.router.navigateByUrl('/private/lotnumber?lotnumber=' + lotnumber + '&lodedon=' + loadedon);
  }

  MachinePerformanceReport(machine) {
    //this.route.navigateByUrl('/private/autoclavereport')
    this.router.navigateByUrl('/private/autoclavereport?machineId=' + machine);

  }
}
