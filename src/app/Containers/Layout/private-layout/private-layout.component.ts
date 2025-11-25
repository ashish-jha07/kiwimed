import { Component, OnInit } from '@angular/core';
import { NotificationHubService } from '../../../Helpers/notification-hub.service';

@Component({
  selector: 'app-private-layout',
  templateUrl: './private-layout.component.html',
  styleUrls: ['./private-layout.component.css']
})
export class PrivateLayoutComponent implements OnInit {

  constructor(private hubService :NotificationHubService) { }

  ngOnInit() {
    this.hubService.initSignalrService('NotificationHubs');
  }

}
