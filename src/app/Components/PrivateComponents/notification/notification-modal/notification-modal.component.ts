import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap';
import { NotificationHubService } from '../../../../Helpers/notification-hub.service';
import { Status } from '../../../../Models/response-model';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-notification-modal',
  templateUrl: './notification-modal.component.html',
  styleUrls: ['./notification-modal.component.css']
})
export class NotificationModalComponent implements OnInit {
Notification:any
  MachineMaintanenceDetails: any;
  Sterilization
  SterilizationItemExpiryDetails: any;
  OTModuleNotificationDetails: any;
  OTModuleNotificationItemsDetails: any;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService, private bsmodalRef: BsModalRef,public notifications:NotificationHubService,private loader:NgxSpinnerService,private alert: CommonAlertService,public homeService:HomeService) { }

  ngOnInit() {



this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    console.log(this.Notification);
    this.GetNotificationDetails();

  }
  GetNotificationDetails(): any {
    if(this.Notification.typeId==1){
      this.notifications.GetOTModuleNotificationDetails(this.Notification).subscribe(resp=>{
        if(resp.status==Status.Success){
          this.OTModuleNotificationDetails = resp.data;
        }
      })
      this.notifications.GetOTModuleNotificationItemsDetails(this.Notification).subscribe(resp=>{
        if(resp.status==Status.Success){
          this.OTModuleNotificationItemsDetails= resp.data;
        }
      })
    }
    else if(this.Notification.typeId==2){    
    this.notifications.GetMachineMaintanenceDetails(this.Notification).subscribe(resp=>{
        if(resp.status==Status.Success){
          this.MachineMaintanenceDetails = resp.data;
        }
      })
    }
    else if(this.Notification.typeId==3){
      this.notifications.GetSterilizationItemExpiryDetails(this.Notification).subscribe(resp=>{
        if(resp.status==Status.Success){
          this.SterilizationItemExpiryDetails = resp.data;
        }
      })
    }
  }
  Cancel(){
   this.bsmodalRef.hide();
 }

 MarkAsRead(){
  if(!this.Notification.isRead){
    this.loader.show();
   this.notifications.NotificationMarkAsRead(this.Notification.id).subscribe(resp=>{
    this.bsmodalRef.hide();
     this.loader.hide();
     if(resp.status==Status.Success){

       this.alert.ShowSuccessAlert(resp.message);
        this.notifications.GetNotificationCount(resp.data);
        this.notifications.OnAllNotifications(resp.data);
        this.notifications.GetNotificationsForSlider(resp.data);

     }
     else{
      this.alert.ShowErrorAlert(resp.message);

     }
   })
  }
}
}
