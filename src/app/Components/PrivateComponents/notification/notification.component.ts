import { Component, OnInit, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { NotificationHubService } from '../../../Helpers/notification-hub.service';
import { Status } from '../../../Models/response-model';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { Subscription, combineLatest } from 'rxjs';
import { BsModalService } from 'ngx-bootstrap';
import { NotificationModalComponent } from './notification-modal/notification-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../Services/user.service';
import { HomeService } from '../../../Services/home.service';
// import { SingltonserviceService } from 'src/app/Services/singltonservice.service';
import { SingltonserviceService } from '../../../Services/singltonservice.service';

@Component({
  selector: 'app-notification',
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.css']
})
export class NotificationComponent implements OnInit {
  subscriptionsNotification: Subscription[] =[];
  bsModalRefAddStock: any;
  notificationId: any;
  UserPermisionButton:any;

  constructor(private fn:SingltonserviceService, private router: Router,private activeRoute:ActivatedRoute,public notification : NotificationHubService,private loader: NgxSpinnerService,private alert:CommonAlertService, private modalService: BsModalService,private changeDetection: ChangeDetectorRef, private userService: UserService, private homeService : HomeService) { 
    this.UserPermisionButton=fn.GetObjectByMenuName('Alert Notification');
    
  }

  ngOnInit() {
    this.router.routeReuseStrategy.shouldReuseRoute = function() {
      return false;
  };
    const routeparams = this.activeRoute.snapshot.params;
    this.notificationId = routeparams.id;
    console.log(this.notificationId);
    
      if(this.notificationId !=null){
         this.notification.GetNotificationDetailById(this.notificationId).subscribe(resp=>{
           if(resp.status==Status.Success){
             this.OpenNotificationPopUp(resp.data);
           }
         }) 
      }
     

  }


  MarkAsRead(notification){
    if(!notification.isRead){
      this.loader.show();
     this.notification.NotificationMarkAsRead(notification.id).subscribe(resp=>{
       this.loader.hide();
       if(resp.status==Status.Success){
         this.alert.ShowSuccessAlert(resp.message);
          this.notification.GetNotificationCount(resp.data);
          this.notification.OnAllNotifications(resp.data);
          this.notification.GetNotificationsForSlider(resp.data);

       }
       else{
        this.alert.ShowErrorAlert(resp.message);

       }
     })
    }
  }
  OpenNotificationPopUp(Notification){
    if(!this.UserPermisionButton.isView){
      return
    }
    var initialState =null;


    
     initialState = {
      Notification : Notification

   }

   const _combine = combineLatest(
     this.modalService.onHide
     
   ).subscribe(() => this.changeDetection.markForCheck());

   this.subscriptionsNotification.push(
     this.modalService.onHide.subscribe(() => {
       
     })
   );

   this.bsModalRefAddStock = this.modalService.show(NotificationModalComponent, {initialState,class:'edit_damaged_modal'} );
  }
}
