import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';
@Injectable({
    providedIn: 'root'
})
export class CategoryService {

    constructor(private httpService: HttpDataService) { }
    GetAllCategories(s,p,sortColumn,sortOrder) {
        return <Observable<ResponseModel>>this.httpService.GetData("/Category/GetallCategoryPagged?search="+s+'&pno='+p+'&sortColumn='+sortColumn+'&sortType='+sortOrder);
      }
      getAllSpecification(): any {
        return < Observable < ResponseModel >> this.httpService.GetData("/Category/getSpecification");
      }
      GetCategoryById(categoryId: string): any {
        return <Observable<ResponseModel>> this.httpService.GetData("/Category/GetCategorybyid?id="+categoryId)
      }
      UpdateCategory(category: any): any {
        return <Observable<ResponseModel>> this.httpService.PostData("/Category/updatecategory",category)
       }
       deleteCategory(categoryId: string): any {
        return <Observable<ResponseModel>> this.httpService.GetData("/Category/deletecategory?categoryId="+categoryId);
         
       } 
      SaveCategory(category): any {
        return <Observable<ResponseModel>> this.httpService.PostData("/Category/createcategory",category);
      }
      getCategory(): any {
        return < Observable < ResponseModel >> this.httpService.GetData("/category/getcategory");
      }
      CheckCategory(category: any): any {
        return <Observable<ResponseModel>> this.httpService.GetData("/Category/getcatgory?category="+category);
         
       }
       RemoveImage(categoryID: string): any {
        return <Observable<ResponseModel>> this.httpService.GetData("/Category/Removeimage?id="+categoryID);
  }

  getCartType(): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/Category/getCartType");
  }
  DownloadFileXl(search) {
    return <Observable<Blob>>this.httpService.DownloadFileXL("/Category/Categoryreportxlsx?search="+search);
  }
  DownloadFilePdf(search) {
    return <Observable<Blob>>this.httpService.DownloadFileXL("/Category/CategoryreportPDF?search="+search);
  }
 
  GetSubCategoryById(subCategoryId): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/Category/getsubcategoryname?subCategoryId="+subCategoryId);
  }
  
 
}
