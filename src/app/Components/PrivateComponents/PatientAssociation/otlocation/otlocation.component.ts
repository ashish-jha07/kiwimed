import { Component, OnInit } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { LocationTypeEnum } from '../../../../Helpers/common-enum';

@Component({
  selector: 'app-otlocation',
  templateUrl: './otlocation.component.html',
  styleUrls: ['./otlocation.component.css']
})
export class OTLocationComponent implements OnInit {
  locationList : any[] = [];
  Location;
  errorMsg: string;
  constructor(private patientAssociationService: PatientAssociationService, private alertService : CommonAlertService, private router: Router ) { }

  ngOnInit() {
    this.getOTLocations()
  }
  getOTLocations(): any {
    this.patientAssociationService.getAllLocationsForDropDown(LocationTypeEnum.OTRoom).subscribe(resp=>{
        if(resp.status== Status.Success){
          this.locationList = resp.data;
        }
        else{
          this.alertService.ShowErrorAlert(resp.message);
        }
      })
  }

  Next(){
      if(this.Location!=undefined && this.Location !="null" && this.Location !=null){
        sessionStorage.setItem("OTLocation", this.Location);
        this.router.navigateByUrl("/private/OROperatorScan");
      }
      else{
        this.errorMsg = "Please Select Any Location";
      }
  }

}
