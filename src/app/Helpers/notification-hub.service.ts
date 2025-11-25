import { Injectable } from '@angular/core';
import * as signalR from "@aspnet/signalr";
import { DynamicScriptLoaderService } from './dynamic-script-loader.service';
import { HttpDataService } from '../Services/http-data.service';
import { Status, ResponseModel } from '../Models/response-model';
import { UserService } from '../Services/user.service';
import { UserModal } from '../Models/usermodal';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
declare var $: any;

@Injectable({
  providedIn: 'root'
})
export class NotificationHubService {

  public baseurl = environment.baseUrl;

  hubconnection: signalR.HubConnection;
  connection: any;
  proxy: any;
  count: number = 0;
  NotificationSliderList :any[] = [];
  Userdata: UserModal = null
  NotificationList :any[] =[]
  constructor(private userservice: UserService,private httpService:HttpDataService) {

  }

  public initSignalrService(hubname): void {

    this.hubconnection = new signalR.HubConnectionBuilder()
      .withUrl(this.baseurl + hubname)
      .build();

    this.hubconnection.start().then(() => {
        let roleid= this.userservice.GetUserData().userrecord.RoleId;
        
        this.hubconnection.invoke('OnClientConnect', roleid);


        this.GetNotificationCount(roleid);
        this.GetNotificationsForSlider(roleid);
        this.OnAllNotifications(roleid);
      }).catch(err => console.log('Error while starting connection: ' + err))
  }


  GetNotificationsForSlider(roleid): any {
    this.hubconnection.invoke('GetNotificationsForSlider', roleid);
    this.hubconnection.on('OnNotificationsForSlider', (data) => {

      
      if (data.status == Status.Success) {
       this.NotificationSliderList = data.data;
      }
    })
  }
  OnAllNotifications(roleid): any {
    this.hubconnection.invoke('GetAllNotifications', roleid);

    this.hubconnection.on('OnAllNotifications', (data) => {
      
      if (data.status == Status.Success) {
        this.NotificationList = data.data;
        // console.log(data);
      }

    })
  }
  GetNotificationCount(roleid): any {
    this.hubconnection.invoke('GetNotificationCount', roleid);

    this.hubconnection.on('OnNotificationCount', (data) => {

      
      if (data.status == Status.Success) {
        this.count = data.data;
      }
    })
  }

  public ReceiveMessage() {
    this.hubconnection.on('ReceiveMessage', (data) => {
      this.count++
      console.log(data);
    })
  }



  NotificationMarkAsRead(id: any): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/notification/markasread?id="+id)
  }

  GetSterilizationItemExpiryDetails(Notification: any): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/notification/getSterilizedItemExpiryDetails?Id="+Notification.id)
  }
  GetMachineMaintanenceDetails(Notification: any): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/notification/getMachineMaintanenceDetails?Id="+Notification.id)
  }
  GetOTModuleNotificationDetails(Notification: any): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/notification/getOTModuleNotificationDetails?Id="+Notification.id)
  }
  GetOTModuleNotificationItemsDetails(Notification: any): any {
    return <Observable<ResponseModel>> this.httpService.GetData("/notification/getOTModuleNotificationItemsDetails?Id="+Notification.id)
  }

  GetNotificationDetailById(Id: any) {
    return <Observable<ResponseModel>> this.httpService.GetData("/notification/getNotificationDetailById?Id="+Id)
  }


}

