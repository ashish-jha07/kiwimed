import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap';
import { HomeService } from '../../../Services/home.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-time-pick',
  templateUrl: './time-pick.component.html',
  styleUrls: ['./time-pick.component.css']
})
export class TimePickComponent implements OnInit {
  time : Date = new Date();
 
  constructor(private  bsMoedlRef: BsModalRef, private homeService: HomeService) { 

    this.time.setHours(0,0);

  }

  ngOnInit() {
  }
  OnOkClick(){
    debugger;
    if(this.time !=null && this.time!=undefined){
      let timeValue = new Date(this.time)
      
      this.homeService.CurrentTime = {hrs : timeValue.getHours(), min: timeValue.getMinutes()};

      this.bsMoedlRef.hide();
      
    }
  }
}
