import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup,FormBuilder,Validators } from '@angular/forms';
import { SetService } from '../../../../Services/set.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest, Subscription } from 'rxjs';
import{ItemTypeRemoveComponent} from '../item-type-remove/item-type-remove.component';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { SetEditComponent } from '../set-edit/set-edit.component';
import { SetAddViewInstrumentModalComponent } from '../set-add-view-instrument-modal/set-add-view-instrument-modal.component';
import { HomeService } from '../../../../Services/home.service';
import { ImageType } from '../../../../Models/ImageType';
import { resolveDep } from '@angular/core/src/view/provider';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
declare var $: any
@Component({
  selector: 'app-set-view-instrument',
  templateUrl: './set-view-instrument.component.html',
  styleUrls: ['./set-view-instrument.component.css']
})
export class SetViewInstrumentComponent implements OnInit {
  SetItemForm:FormGroup;
  
  search ="";
  pageCount:number;
  pageno: number =1;
  setitemlist:any=null;
  setitemlistlist:any[];
  setId;
  loading = false;
  total; //total no of records
  limit = 10;//Item Per page
  UserPermisionButtoninstru:any;
  bsModalRefAddStock: BsModalRef;
  bsModalRefDispose: BsModalRef;
  subscriptionsAddStock: Subscription[] = [];
  subscriptionsDipose: Subscription[] = [];
    InvetoryId;
    imgUrl:any;
    subscribe: Subscription[] = [];
    bsModalRefInstInd: any;
 
  SetSpecificationId: any;
  UserPermision: any;
  deleteinstrumentdetails:any;
  stockRemoveList:any[];
  UserPermisionButton:any;
  constructor(private homeService:HomeService,
     private setservice:SetService,
     private alert:CommonAlertService,
     private router:Router,
     private route:ActivatedRoute,
     private modalService: BsModalService,
     private changeDetection: ChangeDetectorRef,private fn: SingltonserviceService) { 
    // this.UserPermision=fn.GetObjectByName('Sets');
    this.UserPermisionButton=fn.GetObjectByMenuName('Sets');
    this.UserPermisionButtoninstru=fn.GetObjectByMenuName('Instruments');
    const routeparams = this.route.snapshot.params;
    this.setId = routeparams.id
  }

  ngOnInit() {
    // this.route.queryParams.subscribe(params => {
    //   this.setId = params["setId"];
    
    // })
    this.LoadSetitem();
    this.LoadSetitemList();
    
  }
  LoadImage(filename): any {
    this.homeService.GetImageUrl(ImageType.Set,filename).subscribe(resp=>{
      if(resp.status==Status.Success){
        this.imgUrl= resp.data;
      }
    })
  }
  LoadSetitem(): any {
    
    //let value=this.SetItemForm.value;   
    this.setservice.GetSetItem(this.setId).subscribe(resp => {
     if(resp.status==Status.Success){
       console.log(resp.data);
      this.setitemlist = resp.data;
      this.SetSpecificationId = resp.data.specificationId;
      this.LoadImage(resp.data.imageName);
       //this.imgUrl = resp.data.imageName;
      this.total = resp.data.totalCount;
  
     }
     else{
        this.alert.ShowErrorAlert(resp.message);
     }
    }); 
   
  }

  LoadSetitemList(): any {
    
    //let value=this.SetItemForm.value;   
    this.setservice.GetSetItemList(this.setId).subscribe(resp => {
     if(resp.status==Status.Success){
      this.setitemlistlist = resp.data;
      this.total = resp.data.totalCount;
      
      
     
     }
     else{
        this.alert.ShowErrorAlert(resp.message);
     }
    }); 
   
  }
  LoadsetItemRemovalList():any{
    
    //let value=this.SetItemForm.value;   
    this.setservice.GetSetItemList(this.setId).subscribe(resp => {
     if(resp.status==Status.Success){
       
      this.setitemlistlist = resp.data;
     
      this.total = resp.data.totalCount;
 
     }
     else{
        this.alert.ShowErrorAlert(resp.message);
     }
    }); 
   
  }

  AddSetInstrument(){
    const _combine = combineLatest(
      this.modalService.onHide
      
    ).subscribe(() => this.changeDetection.markForCheck());

    //this.subscribe.push(
      this.modalService.onHide.subscribe(() => {
      //  this.LoadsetItemRemovalList();
      this.LoadsetItemRemovalList();
      this.LoadSetitemList();
      this.LoadSetitem()
      })
    //);
    debugger;
    const initialState = {
    SetId : this.setId,
    SetSpecificationId: this.SetSpecificationId
    };
    this.bsModalRefInstInd = this.modalService.show(SetAddViewInstrumentModalComponent, {initialState,class:'edit_damaged_modal'});
  }
  ItemRemove(set){
    
    var initialState = {
      InvatorytypeId : set.inventoryTypeId,
      quantity:set.quantity,
      barcode:set.barCode,
      instrumentid:set.id,
      setid:this.setId,
      StockBarCode : set.inventoryTypeId==2?set.barCode:null
     };
    const _combine = combineLatest(
      this.modalService.onHide
      
    ).subscribe(() => this.changeDetection.markForCheck());

   // this.subscriptionsAddStock.push(
      this.modalService.onHide.subscribe(() => {
        debugger;
        this.LoadsetItemRemovalList();
        this.LoadSetitemList();
        this.LoadSetitem();
      })
    //);

    this.bsModalRefAddStock = this.modalService.show(ItemTypeRemoveComponent, {initialState,class:'edit_damaged_modal'} );
  }





  back(){
    this.router.navigateByUrl("/private/setedit/"+this.setId)
    
  }
  Cancel(){
    this.router.navigateByUrl("/private/sets")

  }

  // if(this.UserPermisionButtoninstru && this.UserPermisionButton.isView !=null && this.UserPermisionButton.isView ){

  EditSetInstrument(instrumentId){
  if(this.UserPermisionButtoninstru && this.UserPermisionButtoninstru.isView !=null && this.UserPermisionButtoninstru.isView ){
    this.router.navigateByUrl("/private/instrumentedit/"+instrumentId)
    }
  }
 

  deleteinstrument(){
    this.setservice.RemoveIndiviualbyid(this.setId,this.deleteinstrumentdetails.barCode,this.deleteinstrumentdetails.id).subscribe(resp=>{
      if(resp.status==Status.Success){
        // this.stockRemoveList = resp.data;
        // this.bsmodalRef.hide();
        //this.alertservice.ShowSuccessAlert(resp.message);
        this.LoadSetitemList();
        this.LoadSetitem();
        $("#setdelte").modal('hide');
      }
      else{
        //this.stockRemoveList = []
        //this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }
  IteminstrumentRemove(set){ 
    if(set.inventoryTypeId==2){
     this.ItemRemove(set);
    } 
    else{
    debugger 
    $("#setdelte").modal('show');
    this.deleteinstrumentdetails=set;
    }
  }
}
