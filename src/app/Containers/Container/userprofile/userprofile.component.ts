import { Component, OnInit, Input } from '@angular/core';
import { UserService } from '../../../Services/user.service';
import { HomeService } from '../../../Services/home.service';
import { ImageType } from '../../../Models/ImageType';
import { Status } from '../../../Models/response-model';

@Component({
  selector: 'app-userprofile',
  templateUrl: './userprofile.component.html',
  styleUrls: ['./userprofile.component.css']
})
export class UserprofileComponent implements OnInit {
  name:string;
imgUrl: string= 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyZpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuNi1jMTQ1IDc5LjE2MzQ5OSwgMjAxOC8wOC8xMy0xNjo0MDoyMiAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTkgKFdpbmRvd3MpIiB4bXBNTTpJbnN0YW5jZUlEPSJ4bXAuaWlkOkY5RTlFMUIzMTAyMDExRTlBMEFBOUM4RDZCRTAyOTM3IiB4bXBNTTpEb2N1bWVudElEPSJ4bXAuZGlkOkY5RTlFMUI0MTAyMDExRTlBMEFBOUM4RDZCRTAyOTM3Ij4gPHhtcE1NOkRlcml2ZWRGcm9tIHN0UmVmOmluc3RhbmNlSUQ9InhtcC5paWQ6RjlFOUUxQjExMDIwMTFFOUEwQUE5QzhENkJFMDI5MzciIHN0UmVmOmRvY3VtZW50SUQ9InhtcC5kaWQ6RjlFOUUxQjIxMDIwMTFFOUEwQUE5QzhENkJFMDI5MzciLz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz7yuEmUAAAG0UlEQVR42uxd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'
  imageName: any;
  operatorid: any;
  constructor(private userservice: UserService,private homeservice: HomeService) { }

  ngOnInit() {
    
    let userdata = this.userservice.GetUserData();
    if(userdata!=null){
     this.name =   userdata.userrecord.FirstName + " " + userdata.userrecord.LastName;
     this.imageName = userdata.userrecord.ImageName;
     this.operatorid=userdata.userrecord.Id;
    
     if(this.imageName!=null && this.imageName!=''){
       this.homeservice.GetImageUrl(ImageType.Users,this.imageName).subscribe(resp=>{
         if(resp.status==Status.Success){
          this.imgUrl = resp.data;
         }
       })
     }
    }
  }

}
