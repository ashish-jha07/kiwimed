import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../Services/user.service';
import { SingltonserviceService } from '../../../Services/singltonservice.service';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { Status } from '../../../Models/response-model';
import { ngxZendeskWebwidgetService } from 'ngx-zendesk-webwidget';
declare var $: any
@Component({
  selector: 'app-support-layout',
  templateUrl: './support-layout.component.html',
  styleUrls: ['./support-layout.component.css']
})
export class SupportLayoutComponent implements OnInit {
  name;
  shownavbar: boolean = false;
  UserPermision = []
  navbarList: any[];
  currentRoleId: number;
  constructor(private userservice: UserService, private fn: SingltonserviceService, private alertService: CommonAlertService, private _ngxZendeskWebwidgetService: ngxZendeskWebwidgetService) {

  }

  ngOnInit() {
    this.fn.UpadteCSSDUserMenuVisibility(true);
  }
  chatSupport() {
    //this._ngxZendeskWebwidgetService.identify({
    //  name: 'Test client',
    //  email: 'tclient@instrutrack.com'
    //})
    //this._ngxZendeskWebwidgetService.show();
    ////$('.src-component-launcher-WidgetLauncher-wrapper').click();
    //$('#launcher').addClass('web_widget_inner')
    //$('#launcher').removeClass('zEWidget-launcher')
  }
  ngOnDestroy() {
    this._ngxZendeskWebwidgetService.hide();
  }
}
