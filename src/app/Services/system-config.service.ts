import { Injectable } from '@angular/core';
import { ResponseModel } from '../Models/response-model';
import { Observable } from 'rxjs';
import { HttpDataService } from './http-data.service';

@Injectable({
  providedIn: 'root'
})
export class SystemConfigService {

  constructor(private httpService: HttpDataService) { }

  getSystemConfig(){
    return <Observable<ResponseModel>> this.httpService.GetData("/SystemConfig/getSystemConfig");
  }

  getControlPoint(){
    return <Observable<ResponseModel>> this.httpService.GetData("/ControlPoint/getControlPoint");
  }

  UpdateSystemConfig(value: any): any {
    return <Observable<ResponseModel>> this.httpService.PostData("/SystemConfig/updateSystemConfig", value);
  }
}
