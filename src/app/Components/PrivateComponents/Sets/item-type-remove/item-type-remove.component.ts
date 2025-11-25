import { Component, OnInit } from '@angular/core';
import { SetService } from '../../../../Services/set.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { BsModalRef } from 'ngx-bootstrap';
import { NgControl, Validators, FormBuilder, FormGroup } from '@angular/forms';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';

@Component({
  selector: 'app-item-type-remove',
  templateUrl: './item-type-remove.component.html',
  styleUrls: ['./item-type-remove.component.css']
})
export class ItemTypeRemoveComponent implements OnInit {
  
  InvatorytypeId;
  setid;
  barcode;
  instrumentid;
  IndivisualRemoveList:any[];
  Quantity;
  stockRemoveList:any[];
  StockBarCode;
  quantity;
  search='';
  errormsg;
  length=16;
  ItemRemoveForm: FormGroup;
  UserPermision: any;
  constructor(private setservice:SetService,
    private alertservice:CommonAlertService,
    private bsmodalRef :BsModalRef, 
    private  fb: FormBuilder,
    private fn: SingltonserviceService) {
      this.UserPermision=fn.GetObjectByName('Sets');

  
   }

  ngOnInit() {
    this.LoadForm();
    this.getInstrumentViewRemoveList();
  }
  LoadForm(): any {
    this.ItemRemoveForm = this.fb.group({
      quantity : [null, Validators.required]
    })
  }
  getInstrumentViewRemoveList(): any {
    
    this.setservice.getAllInstrumentViewRemve(this.setid,this.search,this.instrumentid).subscribe(resp=>{
      if(resp.status==Status.Success){
        this.IndivisualRemoveList = resp.data;
      }
      else{
        this.IndivisualRemoveList = []
      }
    })
  }
  onTextChanged(){
    
    
    this.setservice.getAllInstrumentViewRemve(this.setid,this.search,this.instrumentid).subscribe(resp=>{
      if(resp.status==Status.Success){
        this.IndivisualRemoveList = resp.data;
      }
      else{
        this.IndivisualRemoveList = []
      }
    })

  }
  IndivisualRemove(id,barcode)
  {
    this.setservice.RemoveIndiviualbyid(this.setid,barcode,id).subscribe(resp=>{
      if(resp.status==Status.Success){
        this.stockRemoveList = resp.data;
        this.bsmodalRef.hide();
        this.alertservice.ShowSuccessAlert(resp.message);
      }
      else{
        this.stockRemoveList = []
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }
  StockRemove(barcode)
  {
  
    debugger
    if(this.Quantity!=null && this.Quantity!='')
    {
    
    this.setservice.Removestockbyid(this.setid,barcode,this.Quantity).subscribe(resp=>{
      if(resp.status==Status.Success){
        this.IndivisualRemoveList = resp.data;
        this.bsmodalRef.hide();
        this.alertservice.ShowSuccessAlert(resp.message);
      }
      else{
        this.IndivisualRemoveList = []
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }
  else
  this.errormsg="*Please Enter Quantity";
  }
  Cancel(){
    

   this.bsmodalRef.hide();
 }
}
