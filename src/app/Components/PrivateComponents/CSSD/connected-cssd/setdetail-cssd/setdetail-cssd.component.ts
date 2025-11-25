import { Component, OnInit } from '@angular/core';
import { SetService } from '../../../../../Services/set.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { HomeService } from '../../../../../Services/home.service';
import { ImageType } from '../../../../../Models/ImageType';
@Component({
  selector: 'app-setdetail-cssd',
  templateUrl: './setdetail-cssd.component.html',
  styleUrls: ['./setdetail-cssd.component.css']
})
export class SetdetailCssdComponent implements OnInit {
  setId: number;
  pageType: number = 1 //1=Sent Items , 2= Received Items
  itemBarCode: string = '';
  setitemlistlist;
  total;
  SetSpecificationId;
  setitemlist;
  imgUrl:boolean;
  constructor(private modalService: BsModalService, private setservice: SetService, private router: Router,
    private route: ActivatedRoute, private alert: CommonAlertService,
    private bsmodal: BsModalRef,private homeService:HomeService, ) {
  }
  ngOnInit() {
    this.LoadSetitemList();
    this.LoadSetitem();
  }
  LoadSetitem(): any {
    this.setservice.GetSetItem(this.setId, this.itemBarCode, this.pageType == 2).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.setitemlist = resp.data;
        this.SetSpecificationId = resp.data.specificationId;
        //this.imgUrl = resp.data.imageName;
        this.LoadImage(resp.data.imageName);
        this.total = resp.data.totalCount;
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });
  }
  LoadImage(filename): any {
    this.homeService.GetImageUrl(ImageType.Set,filename).subscribe(resp=>{
      if(resp.status==Status.Success){
        this.imgUrl= resp.data;
      }
    })
  }
  LoadSetitemList(): any {
    this.setservice.GetSetItemList(this.setId, this.itemBarCode, this.pageType == 2).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.setitemlistlist = resp.data;
        this.total = resp.data.totalCount;
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });
  }
  Cancel() {
    this.bsmodal.hide();
  }
}
