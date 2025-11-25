import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap';
import { Router } from '@angular/router';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { SetService } from '../../../../Services/set.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-set-add-view-instrument-modal',
  templateUrl: './set-add-view-instrument-modal.component.html',
  styleUrls: ['./set-add-view-instrument-modal.component.css']
})
export class SetAddViewInstrumentModalComponent implements OnInit {
  SetId: string;
  SetSpecificationId:string;
  errorMsg: string;
  InstrumentData: any;
  barCodeErrorMessage: string;
  quantity: any=null;
  quantityErrormessage: string;
  SetAddForm: FormGroup;

  constructor(private bsmodelref: BsModalRef,private router: Router, private instrument: InstrumentService,private setService:SetService, private alert:CommonAlertService, private fb: FormBuilder) { }
    
  addCheckBoxValue="2";
  barCode=null;
  ngOnInit() {
      this.loadForm();
  }
  loadForm(): any {
    this.SetAddForm = this.fb.group({
        Quantity :[null]
    })
  }
  Cancel(){
    this.bsmodelref.hide()
  }
  OnOkClick(){
    debugger
    if(this.addCheckBoxValue!=null){
    
      if(this.addCheckBoxValue=="1"){
         this.bsmodelref.hide();
          this.router.navigateByUrl("/private/setaddinstrumemnt/"+this.SetId)
      }
      

      else if(this.addCheckBoxValue=="2"){
        
        if(this.validateForm()){
          this.setService.AddExistingInstrument(this.SetId,this.barCode,this.quantity).subscribe(resp=>{
            debugger
            if(resp.status==Status.Success){
              this.bsmodelref.hide();
                this.alert.ShowSuccessAlert(resp.message);
            }
            else{
              this.bsmodelref.hide();
              this.alert.ShowErrorAlert(resp.message);
            }
          })
        }
      }
    }
    else{
      this.errorMsg = 'Please Select Any Option';
    }
  }

  OnChangeChkBox(){
     this.InstrumentData=null;
     this.barCodeErrorMessage = null;
     this.quantityErrormessage =null;
     this.quantity = null;
     //this.barCode=null;
  }

  OnBarcodeChange(){
    
    if(this.barCode !=null && this.barCode!=""){
      this.barCodeErrorMessage=null;
      this.instrument.SearchInstrumentByBarCode(this.barCode, this.SetId).subscribe(resp=>{
        if(resp.status==Status.Success){
          this.InstrumentData = resp.data;
          debugger
          if(this.SetSpecificationId!=resp.data.specificationId){
            this.barCodeErrorMessage ='Set and Item Sterilization mode does not match.'
            this.barCode=null;
          }
        }
        else if(resp.status==Status.Warning){
          this.InstrumentData =resp.data;
          this.barCodeErrorMessage = resp.message;
          
        }
        else{
          this.InstrumentData =null;
          this.barCodeErrorMessage = resp.message;
        }
      })
    }
    else{
      this.InstrumentData = null;
      
    }
  }

  validateForm(): any {
    debugger
   if(this.barCode!=null && this.barCode!=""){
     if((this.quantity==null || this.quantity=="" || this.quantity==0) && (this.InstrumentData.inventoryType=='Stock')){
       this.quantityErrormessage = "* Please Enter the quantity";
       return false;

     }
     else{
       return true;
     }
   }
   else{
    this.barCodeErrorMessage = "* Please Scan the Bar Code";
  return false;
   }
  }

  keyPress(event: any) {
      
    const pattern = /[0-9\+\ ]/;
    let inputChar = String.fromCharCode(event.charCode);
    if (event.keyCode != 8 && !pattern.test(inputChar)) {
      event.preventDefault();
    }
  }
}
