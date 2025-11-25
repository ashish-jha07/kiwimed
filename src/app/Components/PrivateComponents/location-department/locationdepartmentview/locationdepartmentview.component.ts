

import { ActivatedRoute, Router } from '@angular/router';
import { Component, OnInit, ViewChild, ElementRef,ChangeDetectorRef ,TemplateRef} from '@angular/core';
import { TabsetComponent, TabDirective } from 'ngx-bootstrap/tabs';
//import { GridComponent, FilterService, FilterType } from '@syncfusion/ej2-angular-grids';
import { Status } from '../../../../Models/response-model';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { UserService } from '../../../../Services/user.service';


declare var $: any;
@Component({
  selector: 'app-locationdepartmentview',
  templateUrl: './locationdepartmentview.component.html',
  styleUrls: ['./locationdepartmentview.component.css']
})
export class LocationDepartmentViewComponent implements OnInit {
 @ViewChild('tabset') tabset: TabsetComponent;
 locationList: any[] = [];
 sortColumn  : string;
 sortOrder   : string;
 locationData        : {};
 isAdmin  : Boolean = false;

 goto(id){
  this.tabset.tabs[id].active = true;
  this.getAllLocations();
  this.getLocationsData();
}


constructor(private patientService: PatientAssociationService,private loader: NgxSpinnerService,private router: Router,
  private userservice: UserService,){

}
    ngOnInit(): void {
      this.goto(0)
      this.getLocationsData()
      this.getAllLocations()
      let userdata = this.userservice.GetUserData();
      if (userdata != null) {
        let currentRoleID = userdata.userrecord.RoleId;
        if(currentRoleID == 2){
          this.isAdmin=true
        }
      }
    }
    
    getLocationsData():any{

      debugger
      this.loader.show()
      this.patientService.getLocationsData().subscribe(resp => {
       this.loader.hide()
        if (resp.status == Status.Success) {       
          this.locationData = resp.data;

          if (resp.status == Status.Success && (resp.data.cssd == null && resp.data.ot == null && resp.data.opd == null))        
          {
            this.router.navigate(['/private/locationdepartmentconfigcreate'])
          }

          // console.log(this.locationData);
        }
        else {
          this.locationList = [];        
        }
      })
    }



    getAllLocations(): any {      
      let  searchString="";
       let  locationType=0;
      let   status=-1;

      this.patientService.getAllLocationsListforUser(searchString,locationType,status).subscribe(resp => {
  
        if (resp.status == Status.Success) {
          debugger
          this.locationList = resp.data;
        
         // this.router.navigate(['/private/locationdepartmentconfig1'])
        }
        else {
          this.locationList = [];
          // this.alert.ShowErrorAlert(resp.message);
        }
      })
    }
    EditConfirm(){  
      this.router.navigate(['/private/locationdepartmentconfigcreate'])
    }
}


// }
