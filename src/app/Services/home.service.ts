import { Injectable, ElementRef } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable, Subscription } from 'rxjs';
import { ResponseModel, FileResponse, Status } from '../Models/response-model';
import { ImageType } from '../Models/ImageType';
import { CommonAlertService } from '../Helpers/common-alert.service';
import { NotificationHubService } from '../Helpers/notification-hub.service';
import { DatePipe } from '@angular/common';
import { ActionButtons } from '../Helpers/common-enum';

@Injectable({
  providedIn: 'root'
})
export class HomeService {


  CurrentIndex: any;
  SystemDateFormats: SystemDateFormat = new SystemDateFormat();
  CurrentTime: { hrs: number, min: number };
  SystemParameters: any = [];
  allActionButtons: any = [];
  activeInputControl: any;

  constructor(private http: HttpDataService,
    private alert: CommonAlertService,
    private notification: NotificationHubService,
    private datePipe: DatePipe) {
    this.allActionButtons = this.EnumToArray(ActionButtons)
  }

  GetImageUrl(type, filename) {
    return <Observable<ResponseModel>>this.http.GetData("/home/getimageurl?type=" + type + "&filename=" + filename);
  }
  GetDataByBaseURL(baseURL) {
    return <Observable<ResponseModel>>this.http.GetDataBaseURL(baseURL);
  }
  GetBarcode(barcode) {
    return <Observable<ResponseModel>>this.http.GetData("/home/getbarcode?barcode=" + barcode);
  }
  GetDetergentTypes() {
    return <Observable<ResponseModel>>this.http.GetData("/home/getdetergenttype");
  }
  GetDeconTypes() {
    return <Observable<ResponseModel>>this.http.GetData("/home/getdecontype");
  }

  GetOSSDProcessPath(index) {

    let OSSDConfig = sessionStorage.getItem('CSSDConig');
    if (OSSDConfig != null && OSSDConfig != undefined && OSSDConfig != '') {
      let indexId: any = JSON.parse(OSSDConfig)[index]
      sessionStorage.setItem('currentIndex', index);
      switch (indexId.id) {
        case 1: {

          return '/private/cssdoperatorscan'
        }
        case 2: {
          return '/private/cssdmachinescan'
        }
        case 3: {
          return '/private/cssditemscan'
        }
        case 4: {
          return '/private/cssdsterilization'
        }
        default: return '/private/cssdoperatorscan'
      }

    }
  }
  ShowFinalLoad(index) {
    let OSSDConfig = sessionStorage.getItem('CSSDConig');
    console.log(OSSDConfig);

    if (OSSDConfig != null && OSSDConfig != undefined && OSSDConfig != '') {
      let config: any = JSON.parse(OSSDConfig)[index]
      if (config.id == 5) {
        return true
      }
      else {
        return false;
      }
    }
  }
  UploadInventoryFile(formdata: FormData): any {
    return <Observable<ResponseModel>>this.http.PostData("/home/inventorydocsinsert", formdata);
  }
  GetUploadedFiles(entityid, typeid) {
    return <Observable<ResponseModel>>this.http.GetData("/home/inventorydocsselect?EntityId=" + entityid + "&TypeId=" + typeid);
  }
  GetUploadedFilesFromParentHospital(url, entityid, typeid) {
    return <Observable<ResponseModel>>this.http.GetDataBaseURL(url + "/outerhome/inventorydocsselect?EntityId=" + entityid + "&TypeId=" + typeid);
  }
  deleteFiles(id, typeid, entityid): any {
    return <Observable<ResponseModel>>this.http.GetData("/home/inventorydocsremove?id=" + id + "&typeId=" + typeid + "&entityid=" + entityid)
  }
  getPrinterName(type, temperature) {
    return <Observable<ResponseModel>>this.http.GetData("/home/getprintername?type=" + type + "&temperature=" + temperature);
  }
  checkKeyDot(value, id, subid) {
    return <Observable<ResponseModel>>this.http.GetData("/home/checkKeyDot?value=" + value + "&id=" + id + "&subid=" + subid);
  }
  checkAssociationId(value, id) {
    return <Observable<ResponseModel>>this.http.GetData("/home/checkAssociationId?value=" + value + "&id=" + id);

  }
  getAllLocationsForDropDown(locationType = 0): any {
    return <Observable<ResponseModel>>this.http.GetData(`/PatientAssociation/GetAllLocationForDropDown?locationType=${locationType}`);
  }
  DownloadFilePdf(url) {
    return <Observable<Blob>>this.http.DownloadFilePdf(url);
  }
  DownloadFileXl(url) {
    return <Observable<Blob>>this.http.DownloadFileXL(url);
  }
  GetSystemDateFomat(): any {
    this.http.GetData("/home/GetSystemDateFormat").subscribe((resp: ResponseModel) => {
      if (resp.status == Status.Success) {
        this.SystemDateFormats = resp.data;
      }
    })
  }
  GetSystemParameters(): any {
    this.http.GetData("/SystemConfig/GetSystemParameters").subscribe((resp: ResponseModel) => {
      if (resp.status == Status.Success) {
        this.SystemParameters = resp.data;
      }
    })
  }
  GetKeyValueFromStorage(keyName): any {
    return sessionStorage.getItem(keyName);
  }
  showImageInNewTab(type, imageName) {
    this.GetImageUrl(type, imageName).subscribe(resp => {
      if (resp.status == Status.Success) {
        var image = new Image();
        image.src = resp.data;

        var w = window.open("");
        w.document.write(image.outerHTML);
      }
      else {
        this.alert.ShowErrorAlert("File not found , Please try again.");
      }
    })
  }

  GetDayDifference(notificationDate) {
    let date1: any = new Date();
    let date2: any = new Date(notificationDate);
    var diffInSeconds = Math.abs(date1 - date2) / 1000;
    var days = Math.floor(diffInSeconds / 60 / 60 / 24);
    var hours = Math.floor(diffInSeconds / 60 / 60 % 24);
    var minutes = Math.floor(diffInSeconds / 60 % 60);
    var seconds = Math.floor(diffInSeconds % 60);
    // var milliseconds = Math.round((diffInSeconds - Math.floor(diffInSeconds)) * 1000);

    if (days > 0) {
      return days + ' days ago';
    }
    else if (days == 0 && hours > 0) {
      return hours + ' hrs ago.';
    }
    else if (days == 0 && hours == 0 && minutes > 0) {
      return minutes + ' min ago';
    }
    else if (days == 0 && hours == 0 && minutes == 0 && seconds > 0) {
      return seconds + ' sec ago';
    }
  }
  addDaysInCurrentDate(days) {
    return new Date(new Date().setDate(new Date().getDate() + days))
  }
  defaultFromDateForReports(days = -30) {
    return this.addDaysInCurrentDate(days)
  }
  defaultToDateForReports(days = 0) {
    return this.addDaysInCurrentDate(days)
  }

  updateNotification() {
    this.notification.GetNotificationCount('1,2,3')
    this.notification.GetNotificationsForSlider('1,2,3')
    this.notification.OnAllNotifications('1,2,3')
  }

  convertToDateFormat(txt, dateFormat) {
    if (isNaN(Date.parse(txt)) == false && dateFormat) {
      return this.datePipe.transform(new Date(txt), dateFormat);
    }
    else {
      return txt;
    }
  }

  getCurrencyName() {
    var currencyNameRow = this.SystemParameters.find(a => a.sysKey == "CurrencyName");
    if (currencyNameRow) {
      return currencyNameRow.sysValue;
    }
    else {
      return "AED";
    }
  }

  EnumToArray(enumme) {
    return Object.keys(enumme)
      .map(key => enumme[key]);
  }

  checkBarCodeIsButtonBarCode(barCode): boolean {
    if (this.allActionButtons.indexOf(barCode) > -1) {
      return true;
    }
    return false;
  }

  setFocusOnFirstInput(el: ElementRef) {
    const allInputs = el.nativeElement.querySelectorAll('input');
    if (allInputs.length > 0) {
      allInputs[0].focus();
      //allInputs[0].scrollTop = 0;
    }
  }
  setFocusOnActiveControl() {
    if (this.activeInputControl) {
      setTimeout(() => {
        this.activeInputControl.focus();
      }, 200);
    }
    else {
      //setFocusOnFirstInput();
    }
  }
  openPrintWindow(location) {
    //window.open(location, "_blank");

    window.open(location, "_self");
    
    //let newWindow = window.open(location, "_blank");
    //newWindow.close();

    //let newWindow = window.open(location, "_blank");
    //newWindow.document.write(`<p style="width: 100 %; text-align: center; font-size: 30px; margin-top: 250px; color: #e26c6c;">Printing in-progress. Redirecting on site....</p>`);
    //setTimeout(()=>{
    //  newWindow.close();
    //},500)
  }
}

export class SystemDateFormat {
  longDateFormatServer: string;
  longDateFormatClient: string;
  serverDateFormat: string;
  clientShortDateFormat: string;

}
