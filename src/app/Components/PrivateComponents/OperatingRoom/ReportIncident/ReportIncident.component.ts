import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { Subject, Observable } from 'rxjs';
import { FormControl, Validators, FormGroup, FormArray, FormBuilder } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { CssdService } from '../../../../Services/cssd.service';
import { SetService } from '../../../../Services/set.service';
import { MissingService } from '../../../../Services/missing.service';
import { OperationRoomService } from '../../../../Services/OperationRoom.service';
import { type } from 'os';

@Component({
  selector: 'app-ReportIncident',
  templateUrl: './ReportIncident.component.html',
  styleUrls: ['./ReportIncident.component.css']
})
export class ReportIncidentComponent implements OnInit {
 
  incidentType;
  errorMsg: string;
  incidentValue: string;
  ItemBarCode: string;
  barCodeErrorMessage: any;
  ItemId;
  CountSheetList: any[] = [];
  SterilizationForm: FormGroup;
  BarCode;
  CurrentItemData: any;
  DamageItemList: any[] = [];
  DamageItem;
  SoiledItemList: any[] = [];
  SoliedItem;
  DamageLocation;
  txtSoiledNote;
  SoiledItemId;
  AvailableItemList: any[] = [];
  MissingItemList: any[] = [];
  WetPackList: any[] = [];
  OtherItemList: any[] = [];
  WetPacksNote;
  WetPacksItemId;
  OtherNote;
  OtherItemId;
  locationName;
  IncidentsType;
  

  showDamage: boolean = false;
  showSolied: boolean = false;
  showMissing: boolean = false;
  showWetPacks: boolean = false;
  showOthers: boolean = false;
  constructor(private formBuilder: FormBuilder,private cssdservice: CssdService, private alert: CommonAlertService, private setService: SetService,
    private alertService: CommonAlertService, private router: Router, private loader: NgxSpinnerService,
    private missingservice: MissingService, private operatingRoomService: OperationRoomService) {
    //this.LoadForm();
  }

  ngOnInit() {
    this.locationName = sessionStorage.getItem("OTLocation");
    //sessionStorage.setItem("incident", "Page");
    //  //this.locationName = sessionStorage.getItem("OTLocation");
    //  this.router.navigateByUrl("/private/OROperatorScan"); 
     // if (this.locationName == '' || this.locationName == null || this.locationName == undefined) {
        
      //}
      
  }

  //GetItemDetails(scanID: any) {
  //  this.ItemBarCode = scanID;
    
  //  this.OnItemBarCodeScan();
    
  //}

  //selected(Value) {
  //  this.showDamage= false;
  //  this.showSolied = false;
  //  this.showMissing = false;
  //  this.showWetPacks = false;
  //  this.showOthers = false;

  //  this.incidentValue = Value;
   
  //  if (Value == "M")
  //    this.showMissing = true;
  //  if (Value == "S")
  //    this.showSolied = true;
  //  if (Value == "D")
  //    this.showDamage = true;
  //  if (Value == "W")
  //    this.showWetPacks = true;
  //  if (Value == "O")
  //    this.showOthers = true;

  //}

  //OnItemBarCodeScan() {
  //  if (this.ItemBarCode != null && this.ItemBarCode != '') {
  //    this.loader.show();
  //    this.cssdservice.GetCSSDItemByBarCode(this.ItemBarCode).subscribe(resp => {
  //      this.loader.hide();
  //      console.log(resp.data)
  //      if (resp.status == Status.Success) {
  //        debugger
  //        this.CurrentItemData = resp.data;
  //        this.ItemId = resp.data.id;
  //        alert(resp.data.id);
  //        this.LoadCountSheet();
  //      }
  //    });
  //  }
  //    }
  //LoadForm() {
  //  this.SterilizationForm = this.formBuilder.group({
  //    ItemType: [null],
  //    ItemTypeId: [null],
  //    ItemId: [null],
  //    ItemName: [null],
  //    ItemBarCode: [null],
  //    ItemInventoryTypeId: [null],
  //    ItemSpecificationId: [null],
  //    ItemSpecificationName: [null],
  //    ItemStatusId: [null],
  //    ItemWeight: [null],
  //    GenerateCountSheet: [true],
  //    Quantity: [null],
  //    Comment: [null],
  //    CountSheet: this.formBuilder.array([])
  //  })
  //}
  //LoadCountSheet(): any {
   
     
  //    this.setService.GetSetItemList(this.ItemId).subscribe(resp => {
  //      if (resp.status == Status.Success) {
  //        this.CountSheetList = resp.data
         
  //        let formArray = this.SterilizationForm.get('CountSheet') as FormArray;
  //        this.CountSheetList.forEach(ele => {
  //          //changes
            
  //          if (ele.inventoryTypeId == 1) {
  //            this.setService.getAllInstrumentViewRemve(this.ItemId, '', ele.id).subscribe(resp => {
  //              if (resp.status == Status.Success) {
  //                resp.data.forEach(element => {
  //                  this.AvailableItemList.push(element)
  //                  let availableValue = {
  //                    "AvailableItemsBarCode": element.barCode,
  //                    "AvailableItemsBarCodeMessage": 'Missing',
  //                    "AvailableItemsBarCodeMessageCode": 2,
  //                    "ShowReplacement": true,
  //                  }
  //                  let availableFormArray = formArray.controls[this.CountSheetList.indexOf(ele)].get('AvailableItems') as FormArray;
  //                  availableFormArray.push(this.AddAvailabledItemArray(availableValue));
                    
  //                });
  //              }

  //            })
  //            ele.ShowItemScanSheet = true;

  //          }
  //          else {
  //            ele.ShowItemScanSheet = false;

  //          }
  //          let controlArray = this.SterilizationForm.get('CountSheet') as FormArray;
            
  //          let countsheet = {
  //            "parentbarcode": ele.barCode,
  //            "missing": ele.inventoryTypeId == 1 ? ele.quantity : 0,
  //            "required": ele.quantity,
  //            "quantity": ele.inventoryTypeId == 1 ? 0 : ele.quantity,
  //            "InstrumentId": ele.id
  //          }
  //          debugger;
  //          controlArray.push(this.AddCountSheetArray(countsheet))
  //        });

  //      }
  //    })
    
  //}
  //AddCountSheetArray(element): any {
  //  return this.formBuilder.group({
  //    InstrumentId: [element.InstrumentId],
  //    InstrumentParentBarCode: [element.parentbarcode],
  //    Missing: [element.missing, Validators.required],
  //    Damaged: [0, Validators.required],
  //    DamagedItems: this.formBuilder.array([]),
  //    AvailableItems: this.formBuilder.array([]),
  //    Required: [element.required, null],
  //    Actual: [element.quantity, null],
  //    AvailableError: [null],
  //    DamagedError: [null],
  //    AvailableErrorCode: [null],
  //    DamagedErrorCode: [null],
  //    NoOfReplacements: [],
  //    ShowStockMissingDamaged: [false],
  //    NoOfReplacementsError: [null]
  //  })
  //}

  //OnMissingChanged(value, countsheet, index) {
  //  this.GetCountSheetArray().controls[index].get('Actual').setValue(this.SterilizationForm.value.CountSheet[index].Required - (this.SterilizationForm.value.CountSheet[index].Missing + this.SterilizationForm.value.CountSheet[index].Damaged));

  //  if (this.SterilizationForm.value.CountSheet[index].Missing != 0 || this.SterilizationForm.value.CountSheet[index].Damaged != 0) {
  //    this.GetCountSheetArray().controls[index].get('ShowStockMissingDamaged').setValue(true);

  //  }
  //  else {
  //    this.GetCountSheetArray().controls[index].get('ShowStockMissingDamaged').setValue(false);

  //  }

  //  this.GetCountSheetArray().controls[index].get('NoOfReplacements').setValue(null);

  //}


  //OnAllAvailabeBarCodeScan(event) {

  //  if (event.target.value.length == 19) {
  //    this.OnAvailabeChange(event);
  //  }
  //}
  //keyDownAvailableFunction(event) {

  //  if (event.keyCode == 13) {
  //    this.OnAvailabeChange(event);        // rest of your code

  //  }
  //}

  //OnAvailabeChange(event: any): any {
  //  debugger;
  //  let value = event.target.value.trim();
  //  if (value.length > 0) {
  //    this.cssdservice.VarifyInstrument(this.CurrentItemData.barcode, value, this.CurrentItemData.id).subscribe(resp => {
       
  //      console.log(resp);
  //      let index = this.SterilizationForm.value.CountSheet.findIndex(x => x.InstrumentId == resp.data.parentId);

  //      const removeAt: number = this.AvailableItemList.findIndex(item => item.barCode == value);
  //      if (removeAt !== -1) {
  //        this.AvailableItemList.splice(removeAt, 1);
  //      }  
  //      // debugger;
  //      // let value = event.target.value.trim();

  //      let AvailableItems: FormArray = this.GetAvailableItemFormArray(index)

  //      let availableFormvalue = AvailableItems.value;
  //      for (let i = 0; i < availableFormvalue.length; i++) {
  //        if (availableFormvalue[i].SupplementryItemsBarCodeMessage != null && availableFormvalue[i].AvailableItemsBarCode == value) {
  //          AvailableItems.controls[i].get('SupplementryItemsBarCodeMessage').setValue(null);
  //          AvailableItems.controls[i].get('SupplementryItemsBarCodeMessageCode').setValue(1);
  //          AvailableItems.controls[i].get('ReplacementBarCode').setValue(null);

  //        }
  //      }
  //      //  if(value.length>0){
  //      // this.cssdService.VarifyInstrument(this.CurrentItemData.barcode, value, this.CurrentItemData.id,InstrumentId).subscribe(resp => {
  //      let countsheetArray: FormArray = this.GetCountSheetArray();
  //      AvailableItems.controls.forEach(element => {

  //        if (element.get('AvailableItemsBarCode').value == resp.data.barCode) {
  //          element.get('AvailableItemsBarCodeMessage').setValue("Available");
  //          element.get('AvailableItemsBarCodeMessageCode').setValue(1)
  //          element.get('ShowReplacement').setValue(false);
  //          element.get('ReplacementBarCode').setValue(null);

  //        }
  //      });

  //      let availableValue = {
  //        "AvailableItemsBarCode": resp.data.barCode,
  //        "AvailableItemsBarCodeMessage":"a",
  //        "AvailableItemsBarCodeMessageCode": 1,
  //        "ShowReplacement": false,
  //      }

  //      let DamagedItems: FormArray = this.GetDamagedItemFormArray(index)
  //      if (DamagedItems.length > 0) {

  //        let j = 0;
  //        DamagedItems.controls.forEach(element => {

  //          if (element.get('DamagedItemsBarCode').value == resp.data.barCode) {
  //            AvailableItems.push(this.AddAvailabledItemArray(availableValue))
  //            DamagedItems.removeAt(j)
  //          }
  //          j++;
  //        })
  //      }
  //      countsheetArray.controls[index].get('Missing').setValue(this.GetAvailableItemFormArray(index).controls.filter(x => (x.get('AvailableItemsBarCodeMessageCode').value == 2)).length);
  //      countsheetArray.controls[index].get('Damaged').setValue(this.GetDamagedItemFormArray(index).controls.length);

  //      countsheetArray.controls[index].get('Actual').setValue(countsheetArray.controls[index].get('Required').value - (countsheetArray.controls[index].get('Missing').value + countsheetArray.controls[index].get('Damaged').value));
  //      // countsheetArray.controls[index].get('Damaged').setValue(this.GetDamagedItemFormArray(index).length);

  //      this.GetCountSheetArray().controls[index].get('AvailableErrorCode').setValue(1);

  //      // });
  //      //  }

  //      event.target.value = ''


  //    })


  //  }
  //}

  

  //GetCountSheetArray(): FormArray {
  //  return this.SterilizationForm.get('CountSheet') as FormArray
  //}
  //GetAvailableItemFormArray(i): FormArray {
  //  return this.GetCountSheetArray().controls[i].get('AvailableItems') as FormArray
  //}
  //GetDamagedItemFormArray(i): FormArray {
  //  return this.GetCountSheetArray().controls[i].get('DamagedItems') as FormArray
  //}

  //AddAvailabledItemArray(data): any {
  //  return this.formBuilder.group({
  //    AvailableItemsBarCode: [data.AvailableItemsBarCode],
  //    AvailableItemsBarCodeMessage: [data.AvailableItemsBarCodeMessage],
  //    AvailableItemsBarCodeMessageCode: [data.AvailableItemsBarCodeMessageCode],
  //    ShowReplacement: [data.ShowReplacement],
  //    SupplementryItemsBarCodeMessage: [null],
  //    SupplementryItemsBarCodeMessageCode: [null],

  //    ReplacementBarCode: [null],
  //  })
  //}


  
  //OnAllDamagedBarCode(event) {
  //  if (this.DamageLocation == '' || this.DamageLocation == null || this.DamageLocation == undefined) {
  //    alert('Please Select Damage Location First');
  //    this.DamageLocation = ''
  //  }
  //  else {
  //    this.getItemForSoiled(event.target.value,"","D")
  //  }
  //  event.target.value = ''
  //  }
  //keyDownDamagedFunction(event) {

  //  if (event.keyCode == 13) {
  //    this.getItemForSoiled(event.target.value,"","D");

  //  }
  //}
  //damageLocation(location: any) {
  //  if (location=="CSSD")
  //    this.DamageLocation = "Broken In CSSD";
  //  else
  //    this.DamageLocation = "Broken In OT";
  //}

  ////getByBarcode(barcode) {
   
  ////    this.missingservice.getByBarcode(barcode.trim()).subscribe(res => {
  ////      if (res.status == Status.Success) {
  ////        this.DamageItem = res.data;
  ////        this.DamageItem.location = this.DamageLocation;
  ////        if (this.DamageItemList.some((item) => item.barcode == this.DamageItem.barcode)) {

  ////        }
  ////        else {
  ////          this.DamageItemList.push(this.DamageItem)
  ////          this.DamageLocation = null;
  ////        }
         
  ////      } 
        
  ////    });
  ////}


  //AddNote() {
    
  //  this.getItemForSoiled(this.SoiledItemId, this.txtSoiledNote, this.incidentValue)
  //}
  //getItemForSoiled(barcode,Note,Type) {
  
  //  this.missingservice.getByBarcode(barcode.trim()).subscribe(res => {
  //    if (res.status == Status.Success) {
  //      debugger;
  //      this.SoliedItem = res.data;
  //      if (Type == "D")
  //        this.SoliedItem.Note = this.DamageLocation;
  //      else
  //      this.SoliedItem.Note = Note;
  //      this.SoliedItem.IncidentValue = Type;

  //      if (Type == "D") {
  //        if (this.DamageItemList.some((item) => item.barcode == this.SoliedItem.barcode)) {

  //        }
  //        else {
  //          this.SoliedItem.location = this.DamageLocation;
  //          this.DamageItemList.push(this.SoliedItem)
  //          this.DamageLocation = null;
  //        }
  //      }

  //      if (Type == "S") {
  //        if (this.SoiledItemList.some((item) => item.barcode == this.SoliedItem.barcode)) {

  //        }
  //        else {
  //          this.SoiledItemList.push(this.SoliedItem)

  //        }
  //      }

  //      if (Type == "W") {
  //        if (this.WetPackList.some((item) => item.barcode == this.SoliedItem.barcode)) {

  //        }
  //        else {
  //          this.WetPackList.push(this.SoliedItem)

  //        }
  //      }

  //      if (Type == "O") {

  //        if (this.OtherItemList.some((item) => item.barcode == this.SoliedItem.barcode)) {

  //        }
  //        else {
  //          this.SoliedItem.Incident = this.IncidentsType;
  //          this.OtherItemList.push(this.SoliedItem)

  //        }
  //      }


  //    }

  //  });
  //}
  //AddDamagedItemArray(data): any {
  //  return this.formBuilder.group({
  //    DamagedItemsBarCode: [data.DamagedItemBarCode],
  //    DamagedItemsBarCodeMessage: [data.DamagedItemBarCodeMessage],
  //    DamagedItemsBarCodeMessageCode: [data.DamagedItemBarCodeMessageCode],
  //    ShowReplacement: [true],
  //    SupplementryItemsBarCodeMessage: [null],
  //    SupplementryItemsBarCodeMessageCode: [null],
  //    ReplacementBarCode: [null],
  //  })
  //}

  //AddNoteWetPacks() {
  //  this.getItemForSoiled(this.WetPacksItemId, this.WetPacksNote, this.incidentValue)
  //}

  //AddNoteOthers() {
  //  this.getItemForSoiled(this.OtherItemId, this.OtherNote, this.incidentValue)
  //}


  //SaveIncident() {

  //  debugger;
   
  //  let formdata: any = {};
  //  //IncidentsType
  //  if (this.incidentValue=="S")
  //    formdata.JsonData = JSON.stringify(this.SoiledItemList);
  //  else if (this.incidentValue == "W")
  //    formdata.JsonData = JSON.stringify(this.WetPackList);
  //  else if (this.incidentValue == "O")
  //    formdata.JsonData = JSON.stringify(this.OtherItemList);
  //  else if (this.incidentValue == "D")
  //    formdata.JsonData = JSON.stringify(this.DamageItemList);
    
  //  formdata.IncidentType = this.incidentValue;
  //  formdata.ReportedBy = 1;//sessionStorage.getItem("UserID");
  //  formdata.DamageLocationId = 0;//sessionStorage.getItem("OTLocationId")
  //  this.operatingRoomService.SaveIncidentReport(formdata).subscribe(resp => {

  //      this.loader.hide();
  //      if (resp.status == Status.Success) {
  //        this.alert.ShowSuccessAlert(resp.message);
  //        //  resp.data.forEach((url)=>{
  //        //   var childWindow =    window.open(url+"&base="+this.baseurl+"","_blank",'moda=1');
  //        //  childWindow.location.reload();

  //        //  })
  //       // window.open(resp.data + "&base=" + this.baseurl + "", "_blank")
  //      }
  //      else {
  //        this.alert.ShowErrorAlert(resp.message);
  //      }
        

  //    });
  //}

  //SaveMissingIncident() {
  //  debugger;

  //  let formdata: any = {};
  //  formdata.JsonData = JSON.stringify(this.AvailableItemList);

  //  formdata.IncidentType = this.incidentValue;
  //  formdata.ReportedBy = 1;//sessionStorage.getItem("UserID");
  //  formdata.DamageLocationId = 0;//sessionStorage.getItem("OTLocationId")
  //  this.operatingRoomService.SaveIncidentReport(formdata).subscribe(resp => {

  //    this.loader.hide();
  //    if (resp.status == Status.Success) {
  //      this.alert.ShowSuccessAlert(resp.message);
  //    }
  //    else {
  //      this.alert.ShowErrorAlert(resp.message);
  //    }

  //  });
  //}
}
