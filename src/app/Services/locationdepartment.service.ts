import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';
@Injectable({
    providedIn: 'root'
})
export class LocationDepartmentService   {

    constructor(private httpService: HttpDataService) { }



createMapping(locationDept: any): any {
    
    return <Observable<ResponseModel>> this.httpService.PostData("/location/createMapping",locationDept);
  }

  getLocationsData(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/location/getlocattiondata");
  }

  

}
