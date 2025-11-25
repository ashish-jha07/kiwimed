import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';

@Injectable({
  providedIn: 'root'
})

export class StorageAreaService {

  constructor(private httpService: HttpDataService) { }

  GetUserScanedBarCode(): string {
    var scanedBarCode = sessionStorage.getItem('SAMOperatorBarCode');
    return scanedBarCode;
  }

  GetUserScanedLocation(): string {
    var scanedLocation = sessionStorage.getItem('SAMLocation');
    return scanedLocation;
  }

  ValidateItemToChangeLocation(ItemBarCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData("/sam/validateitemtochangelocation?barcode=" + ItemBarCode);
  }
  UpdateItemCurrentLocation(data): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/sam/updateitemcurrentlocation", data);
  }
  //Dispatch Items (ValidateFor=1 Dispatch Items,2=Advance distribution)
  ValidateCartOrOperatorForDispatchItems(ValidateFor: number, ItemBarCode: string, isStorageTrolley: boolean = false): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/sam/validateCartOrOperatorForDispatchItems?ValidateFor=${ValidateFor}&barcode=${ItemBarCode}&isStorageTrolley=${isStorageTrolley}`);
  }
  ValidateItemIdForDispatchItems(ValidateFor:number,ItemBarCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/sam/validateItemIdForDispatchItems?ValidateFor=${ValidateFor}&barcode=${ItemBarCode}`);
  }
  SaveDispatchItems(data): any {
    console.log(data);
    return <Observable<ResponseModel>>this.httpService.PostData("/sam/saveDispatchItems", data);
  }

  SaveDistrubutionItems(data): any {
    console.log(data);
    return <Observable<ResponseModel>>this.httpService.PostData("/sam/SaveDistributionItems", data);
  }


  SaveOTDispatch(data): any {
    console.log(data);
    return <Observable<ResponseModel>>this.httpService.PostData("/sam/SaveOTDispatch", data);
  }

  // Receive Items
  ValidateCartForReceiveItems(ValidateFor: number, ItemBarCode: string): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/sam/validateCartForReceiveItems?ValidateFor=${ValidateFor}&barcode=${ItemBarCode}`);
  }
  SaveReceivedItems(data): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/sam/saveReceivedItems", data);
  }
  SaveOTReceivedItems(data): any {
    return <Observable<ResponseModel>>this.httpService.PostData("/sam/saveOTReceivedItems", data);
  }
  // Fast Track Items
  GetFastTrackItems(ValidateFor: number, ItemBarCode: string, labelCode: string, pno): any {
    return <Observable<ResponseModel>>this.httpService.GetData(`/sam/GetFastTrackItems?ValidateFor=${ValidateFor}&barcode=${ItemBarCode}&pno=${pno}&labelCode=${labelCode}`);

    
  }
}

