import { Component } from '@angular/core';
import { HomeService } from './Services/home.service';
import { UserService } from './Services/user.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'app';

  constructor(private homeService: HomeService, private userService: UserService) {
    if (!this.homeService.SystemDateFormats) {
      this.homeService.GetSystemDateFomat();
    }
    // 
    if (!this.homeService.SystemParameters || this.homeService.SystemParameters.length == 0) {
      this.homeService.GetSystemParameters();
    }
  }

  onAlertOkClick() {
    this.homeService.setFocusOnActiveControl();
  }
}
