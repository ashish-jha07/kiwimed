import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ResponseModel } from "../Models/response-model";
import { HttpDataService } from "./http-data.service";


@Injectable({
    providedIn: "root"
})

export class UserRolePermissionService {
    constructor(private httpService: HttpDataService) { }
    /**
     * @param search as search setring 
     * @param pno as pagne number
     * @returns role and permission list
     */
    GetAllUsersList(search: string, pno) {
        return <Observable<ResponseModel>>this.httpService.GetData("/User/getallrole?search="+search+ "&pno=" + pno);
    }

    GetCreateUserRolePermissionData() {
        return <Observable<ResponseModel>>this.httpService.GetData("/roleandpermission");
    }


    DownloadFileXl(search) {
        return <Observable<Blob>>this.httpService.DownloadFileXL("/User/rolelistreportxlsx?search="+search);
      }



      GetRoleById(roleid: any): any {
        return <Observable<ResponseModel>>this.httpService.GetData("/User/getrole?roleid=" + roleid);
    
      }

      createUpdateRole(value: any): any {
        return <Observable<ResponseModel>>this.httpService.PostData("/User/createRole", value);
      }

      getRoless(value: any): any {
        return <Observable<ResponseModel>>this.httpService.PostData("/User/createRole", value);
      }
    //   /api/User/createRole(model)  - POST

    getRoleByName(roleName){
      return <Observable<ResponseModel>> this.httpService.GetData("/User/getrolename?rolename="+roleName);
    }
}
