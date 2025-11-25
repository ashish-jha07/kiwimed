import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, Validators, FormGroup, FormArray, FormArrayName } from '@angular/forms';
import { CssdService } from '../../../../Services/cssd.service';
import { SetService } from '../../../../Services/set.service';
import { Status } from '../../../../Models/response-model';
import { Router } from '@angular/router';
import { HomeService } from '../../../../Services/home.service';
import { Location } from '@angular/common';
import { ImageType } from '../../../../Models/ImageType';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { element } from '@angular/core/src/render3';
import { environment } from '../../../../../environments/environment';
@Component({
  selector: 'app-sterilization',
  templateUrl: './sterilization.component.html',
  styleUrls: ['./sterilization.component.css']
})
export class SterilizationComponent implements OnInit {
  @ViewChild('availableBarcodeInput') availableBarcodeInput: ElementRef
  SetIndicatorsDetails: any;
  ItemType: string;
  ItemWeight: number;
  ItemBarCode: string;
  ItemId: string;
  ItemName: string;
  SterilizationType: string;
  LotNumber: string;
  MachineId: string;
  OperatorId: string;
  MachineType: string;
  CountSheetList: any[] = [];
  ShowItemScanSheet = false;
  imgUrl: string = 'assets/images/upload-files.png'
  SterilizationForm: FormGroup;
  CurrentItemData: any;
  ItemTypeId: any;
  ItemStatusId: any;
  ItemSpecificationName: any;
  ItemSpecificationId: any;
  ItemInventoryTypeId: any;
  ShowFinalLoad: boolean;
  AvailableQty: any;
  Filename: any;
  public endpointurl = environment.apiEndpoint;
  constructor(private formBuilder: FormBuilder, private cssdService: CssdService, private setService: SetService,
    private router: Router, private alertservice: CommonAlertService, private homeService: HomeService, private location: Location, private alert: CommonAlertService, private loader: NgxSpinnerService) {
    this.ShowFinalLoad = this.homeService.ShowFinalLoad(parseInt(sessionStorage.getItem('currentIndex')) + 1)
    this.LoadForm();
  }
  ngOnInit() {
    if (this.availableBarcodeInput)
      this.availableBarcodeInput.nativeElement.focus();
    this.CurrentItemData = JSON.parse(sessionStorage.getItem('ItemRecord'))
    let machineData = JSON.parse(sessionStorage.getItem('MachineRecord'))
    if (this.CurrentItemData != undefined && this.CurrentItemData != null) {
      this.ItemType = this.CurrentItemData.typename;
      this.ItemTypeId = this.CurrentItemData.itemType;
      this.ItemId = this.CurrentItemData.id;
      this.ItemName = this.CurrentItemData.name;
      this.ItemBarCode = this.CurrentItemData.barcode;
      this.SterilizationType = this.CurrentItemData.specificationName;
      this.ItemInventoryTypeId = this.CurrentItemData.inventoryTypeId;
      this.ItemSpecificationId = this.CurrentItemData.specificationId;
      this.ItemSpecificationName = this.CurrentItemData.specificationName;
      this.ItemWeight = this.CurrentItemData.itemWeight;
      this.AvailableQty = this.CurrentItemData.availableQty;
      this.SterilizationForm.get('ItemBarCode').setValue(this.ItemBarCode);
      if (this.ItemInventoryTypeId == 2 && this.ItemTypeId == 2) {
        this.SterilizationForm.get("Quantity").setValue("0");
      }
      else {
        this.SterilizationForm.get("Quantity").setValue("1");
        this.AvailableQty = 1;
      }
      if (this.ItemInventoryTypeId == 0) {
        this.homeService.GetImageUrl(ImageType.Set, this.CurrentItemData.imageName).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.imgUrl = resp.data;
          }
        })
      }
      else {
        if (this.ItemInventoryTypeId == 2) {
          this.SterilizationForm.get('Quantity').setValidators(Validators.required);
          this.SterilizationForm.get('Quantity').updateValueAndValidity();
        }
        this.homeService.GetImageUrl(ImageType.Instruments, this.CurrentItemData.imageName).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.imgUrl = resp.data;
          }
        })
      }
      this.LoadCountSheet();
    }
    this.LotNumber = sessionStorage.getItem('LotNumber')
    this.OperatorId = sessionStorage.getItem('OperatorBarCode')
    if (machineData != null && machineData != '') {
      this.MachineId = machineData.barcode;
      this.MachineType = machineData.specificationName;
      this.Filename = machineData.filename;
    }
  }

  LoadCountSheet(): any {
    if (this.ItemTypeId == '1') {
      this.setService.GetSetIndicatorDetails(this.ItemId).subscribe(resp => {
        if (resp.status == Status.Success) {
          debugger;
          this.SetIndicatorsDetails = resp.data
        }
      })
      this.setService.GetSetItemList(this.ItemId).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.CountSheetList = resp.data
          let formArray = this.SterilizationForm.get('CountSheet') as FormArray;
          this.CountSheetList.forEach(ele => {
            if (ele.inventoryTypeId == 1) {
              this.setService.getAllInstrumentViewRemve(this.ItemId, '', ele.id).subscribe(resp => {
                if (resp.status == Status.Success) {
                  resp.data.forEach(element => {
                    let availableValue = {
                      "AvailableItemsBarCode": element.barCode,
                      "AvailableItemsBarCodeMessage": 'Missing',
                      "AvailableItemsBarCodeMessageCode": 2,
                      "ShowReplacement": true,
                    }
                    let availableFormArray = formArray.controls[this.CountSheetList.indexOf(ele)].get('AvailableItems') as FormArray;
                    availableFormArray.push(this.AddAvailabledItemArray(availableValue));
                  });
                }
              })
              ele.ShowItemScanSheet = true;
            }
            else {
              ele.ShowItemScanSheet = false;
            }
            let controlArray = this.SterilizationForm.get('CountSheet') as FormArray;
            let countsheet = {
              "parentbarcode": ele.barCode,
              "missing": ele.inventoryTypeId == 1 ? ele.quantity : 0,
              "required": ele.quantity,
              "quantity": ele.inventoryTypeId == 1 ? 0 : ele.quantity,
              "InstrumentId": ele.id
            }
            controlArray.push(this.AddCountSheetArray(countsheet))
          });
        }
      })
    }
  }


  LoadForm() {
    this.SterilizationForm = this.formBuilder.group({
      ItemType: [null],
      ItemTypeId: [null],
      ItemId: [null],
      ItemName: [null],
      ItemBarCode: [null],
      ItemInventoryTypeId: [null],
      ItemSpecificationId: [null],
      ItemSpecificationName: [null],
      ItemStatusId: [null],
      ItemWeight: [null],
      GenerateCountSheet: [true],
      Quantity: [null],
      Comment: [null],
      CountSheet: this.formBuilder.array([])
    })
  }
  AddCountSheetArray(element): any {
    return this.formBuilder.group({
      InstrumentId: [element.InstrumentId],
      InstrumentParentBarCode: [element.parentbarcode],
      Missing: [element.missing, Validators.required],
      Damaged: [0, Validators.required],
      DamagedItems: this.formBuilder.array([]),
      AvailableItems: this.formBuilder.array([]),
      Required: [element.required, null],
      Actual: [element.quantity, null],
      AvailableError: [null],
      DamagedError: [null],
      AvailableErrorCode: [null],
      DamagedErrorCode: [null],
      NoOfReplacements: [],
      ShowStockMissingDamaged: [false],
      NoOfReplacementsError: [null]
    })
  }
  AddAvailabledItemArray(data): any {
    return this.formBuilder.group({
      AvailableItemsBarCode: [data.AvailableItemsBarCode],
      AvailableItemsBarCodeMessage: [data.AvailableItemsBarCodeMessage],
      AvailableItemsBarCodeMessageCode: [data.AvailableItemsBarCodeMessageCode],
      ShowReplacement: [data.ShowReplacement],
      SupplementryItemsBarCodeMessage: [null],
      SupplementryItemsBarCodeMessageCode: [null],
      ReplacementBarCode: [null],
    })
  }

  AddDamagedItemArray(data): any {
    return this.formBuilder.group({
      DamagedItemsBarCode: [data.DamagedItemBarCode],
      DamagedItemsBarCodeMessage: [data.DamagedItemBarCodeMessage],
      DamagedItemsBarCodeMessageCode: [data.DamagedItemBarCodeMessageCode],
      ShowReplacement: [true],
      SupplementryItemsBarCodeMessage: [null],
      SupplementryItemsBarCodeMessageCode: [null],
      ReplacementBarCode: [null],
    })
  }

  OnDamagedChanged(value, countsheet, index) {
    this.GetCountSheetArray().controls[index].get('Actual').setValue(this.SterilizationForm.value.CountSheet[index].Required - (this.SterilizationForm.value.CountSheet[index].Missing + this.SterilizationForm.value.CountSheet[index].Damaged));
    if (this.SterilizationForm.value.CountSheet[index].Missing != 0 || this.SterilizationForm.value.CountSheet[index].Damaged != 0) {
      this.GetCountSheetArray().controls[index].get('ShowStockMissingDamaged').setValue(true);
    }
    else {
      this.GetCountSheetArray().controls[index].get('ShowStockMissingDamaged').setValue(false);
    }
    this.GetCountSheetArray().controls[index].get('NoOfReplacements').setValue(null);
  }
  OnMissingChanged(value, countsheet, index) {
    this.GetCountSheetArray().controls[index].get('Actual').setValue(this.SterilizationForm.value.CountSheet[index].Required - (this.SterilizationForm.value.CountSheet[index].Missing + this.SterilizationForm.value.CountSheet[index].Damaged));
    if (this.SterilizationForm.value.CountSheet[index].Missing != 0 || this.SterilizationForm.value.CountSheet[index].Damaged != 0) {
      this.GetCountSheetArray().controls[index].get('ShowStockMissingDamaged').setValue(true);
    }
    else {
      this.GetCountSheetArray().controls[index].get('ShowStockMissingDamaged').setValue(false);
    }
    this.GetCountSheetArray().controls[index].get('NoOfReplacements').setValue(null);
  }




  AddMore() {
    var quantity = this.SterilizationForm.get("Quantity").value
    if (quantity == "0" || quantity == '' || quantity == null) {
      this.alertservice.ShowErrorAlert("Quantity should be not 0, blank or null");
      this.router.navigateByUrl("/private/cssdsterilization");
    }
    else if (quantity > this.AvailableQty) {
      this.alertservice.ShowErrorAlert("Quantity should not be greater than available quantity");
      this.router.navigateByUrl("/private/cssdsterilization");
    }
    else {
      if (this.IsSterilizeFormValid()) {
        this.SetSterilizedFormValues();
        this.AddMoreValue()
        return this.router.navigateByUrl("/private/cssditemscan");
      }
    }
  }

  AddMoreValue(): any {
    let SterilizedData = new SterilizationFormData();
    SterilizedData.ItemData = [];
    if (sessionStorage.getItem('SterilizationData') != null && sessionStorage.getItem('SterilizationData') != '') {
      SterilizedData.ItemData = JSON.parse(sessionStorage.getItem('SterilizationData')).ItemData;
    }
    SterilizedData.ItemData.push(this.SterilizationForm.value);
    this.FinalSave('add');
  }


  IsSterilizeFormValid(): any {
    let retval = true;
    let countsheetArray = this.GetCountSheetArray();
    for (var i = 0; i < countsheetArray.length; i++) {
      if (this.CountSheetList[i].inventoryTypeId == 1) {
        for (var j = 0; j < this.SterilizationForm.value.CountSheet[i].AvailableItems.length; j++) {
          if (this.SterilizationForm.value.CountSheet[i].AvailableItems[j].ShowReplacement == true && this.SterilizationForm.value.CountSheet[i].AvailableItems[j].SupplementryItemsBarCodeMessageCode == 2 && this.SterilizationForm.value.CountSheet[i].AvailableItems[j].SupplementryItemsBarCodeMessage != "" && this.SterilizationForm.value.CountSheet[i].AvailableItems[j].SupplementryItemsBarCodeMessage != null) {
            retval = false;
          }
        }
        for (var j = 0; j < this.SterilizationForm.value.CountSheet[i].DamagedItems.length; j++) {

          if (this.SterilizationForm.value.CountSheet[i].DamagedItems[j].ShowReplacement == true && this.SterilizationForm.value.CountSheet[i].DamagedItems[j].SupplementryItemsBarCodeMessageCode == 2 && this.SterilizationForm.value.CountSheet[i].DamagedItems[j].SupplementryItemsBarCodeMessage != "" && this.SterilizationForm.value.CountSheet[i].DamagedItems[j].SupplementryItemsBarCodeMessage != null) {
            retval = false;
          }
        }
      }
      else if (this.CountSheetList[i].inventoryTypeId == 2 && countsheetArray.controls[i].get('ShowStockMissingDamaged').value == true) {
        const pattern = /^[0-9]*$/;
        if (countsheetArray.controls[i].get('NoOfReplacements').value != null && !pattern.test(countsheetArray.controls[i].get('NoOfReplacements').value)) {
          countsheetArray.controls[i].get('NoOfReplacementsError').setValue("* Please Enter Valid Numbers");
          retval = false;
        }
      }
    }
    return retval;
  }

  FinalSave(type) {
    var quantity = this.SterilizationForm.get("Quantity").value
    if (quantity == "0" || quantity == '' || quantity == null) {
      this.alertservice.ShowErrorAlert("Quantity should be not 0, blank or null");
      this.router.navigateByUrl("/private/cssdsterilization");
    }
    else if (quantity > this.AvailableQty) {
      this.alertservice.ShowErrorAlert("Quantity should not be greater than available quantity");
      this.router.navigateByUrl("/private/cssdsterilization");
    }
    else {
      if (this.IsSterilizeFormValid()) {
        let formData = new SterilizationFormData()
        formData.ItemData = [];
        this.SetSterilizedFormValues();
        if (sessionStorage.getItem('SterilizationData') != null && sessionStorage.getItem('SterilizationData') != undefined && sessionStorage.getItem('SterilizationData') != '') {
          formData.ItemData = JSON.parse(sessionStorage.getItem('SterilizationData')).ItemData;
        }
        formData.ItemData.push(this.SterilizationForm.value);
        formData.MachineBarCode = this.MachineId
        formData.OperatorBarCode = this.OperatorId
        formData.LotNumber = this.LotNumber;
        formData.MachineType = this.MachineType;
        formData.Filename = this.Filename;
        sessionStorage.setItem("FinalData", JSON.stringify(formData));
        sessionStorage.setItem("SterilizationData", JSON.stringify(formData));
        if (type !== 'add')
          this.router.navigateByUrl("/private/sterilizationreview");
      }
    }
  }

  SetSterilizedFormValues() {
    if (this.ItemTypeId == 1) {
      if (this.SetIndicatorsDetails.indicatorRequiredCSSD == true) {
        this.alert.ShowWarningAlert("This type of item required " + this.SetIndicatorsDetails.indicatorTypeCSSD + " type of indicator")
      }
    }
    this.SterilizationForm.get('ItemType').setValue(this.ItemType)
    this.SterilizationForm.get('ItemTypeId').setValue(this.ItemTypeId)
    this.SterilizationForm.get('ItemId').setValue(this.ItemId)
    this.SterilizationForm.get('ItemName').setValue(this.ItemName)
    this.SterilizationForm.get('ItemBarCode').setValue(this.ItemBarCode)
    this.SterilizationForm.get('ItemInventoryTypeId').setValue(this.ItemInventoryTypeId)
    this.SterilizationForm.get('ItemSpecificationId').setValue(this.ItemSpecificationId)
    this.SterilizationForm.get('ItemSpecificationName').setValue(this.ItemSpecificationName)
    this.SterilizationForm.get('ItemStatusId').setValue(this.ItemStatusId)
    if (this.ItemInventoryTypeId == 2 && this.ItemTypeId == 2) {
      this.ItemWeight = (this.SterilizationForm.get('Quantity').value) * (this.ItemWeight)
    }
    this.SterilizationForm.get('ItemWeight').setValue(this.ItemWeight)
  }

  Cancel() {
    sessionStorage.removeItem('ItemRecord');
    sessionStorage.removeItem('MachineRecord');
    sessionStorage.removeItem('SterilizationData');
    sessionStorage.removeItem('OperatorBarCode');
    this.router.navigateByUrl(this.homeService.GetOSSDProcessPath(0));
  }
  Back() {
    this.location.back();
  }
  Next() {
    var quantity = this.SterilizationForm.get("Quantity").value
    if (quantity == "0" || quantity == '' || quantity == null) {
      this.alertservice.ShowErrorAlert("Quantity should be not 0, blank or null");
      this.router.navigateByUrl("/private/cssdsterilization");
    }
    else if (quantity > this.AvailableQty) {
      this.alertservice.ShowErrorAlert("Quantity should not be greater than available quantity");
      this.router.navigateByUrl("/private/cssdsterilization");
    }
    else {
      if (this.IsSterilizeFormValid()) {
        let formData = new SterilizationFormData()
        formData.ItemData = [];
        this.SetSterilizedFormValues();
        if (sessionStorage.getItem('SterilizationData') != null && sessionStorage.getItem('SterilizationData') != undefined && sessionStorage.getItem('SterilizationData') != '') {
          formData.ItemData = JSON.parse(sessionStorage.getItem('SterilizationData')).ItemData;
        }
        formData.ItemData.push(this.SterilizationForm.value);
        sessionStorage.setItem('SterilizationData', JSON.stringify(formData));
        this.router.navigateByUrl(this.homeService.GetOSSDProcessPath(parseInt(sessionStorage.getItem('currentIndex')) + 1))
      }
    }
  }

  OnAllAvailabeChange(event, index, InstrumentId) {
    let value = event.target.value.trim();
    let AvailableItems: FormArray = this.GetAvailableItemFormArray(index)
    let availableFormvalue = AvailableItems.value;
    for (let i = 0; i < availableFormvalue.length; i++) {
      if (availableFormvalue[i].SupplementryItemsBarCodeMessage != null && availableFormvalue[i].AvailableItemsBarCode == value) {
        AvailableItems.controls[i].get('SupplementryItemsBarCodeMessage').setValue(null);
        AvailableItems.controls[i].get('SupplementryItemsBarCodeMessageCode').setValue(1);
        AvailableItems.controls[i].get('ReplacementBarCode').setValue(null);
      }
    }
    if (value.length > 0) {
      this.cssdService.VarifyInstrument(this.CurrentItemData.barcode, value, this.CurrentItemData.id, InstrumentId).subscribe(resp => {
        if (resp.status == Status.Success) {
          let countsheetArray: FormArray = this.GetCountSheetArray();
          AvailableItems.controls.forEach(element => {
            if (element.get('AvailableItemsBarCode').value == resp.data) {
              element.get('AvailableItemsBarCodeMessage').setValue(resp.message);
              element.get('AvailableItemsBarCodeMessageCode').setValue(1)
              element.get('ShowReplacement').setValue(false);
              element.get('ReplacementBarCode').setValue(null);
            }
          });
          let availableValue = {
            "AvailableItemsBarCode": resp.data,
            "AvailableItemsBarCodeMessage": resp.message,
            "AvailableItemsBarCodeMessageCode": 1,
            "ShowReplacement": false,
          }
          let DamagedItems: FormArray = this.GetDamagedItemFormArray(index)
          if (DamagedItems.length > 0) {
            let j = 0;
            DamagedItems.controls.forEach(element => {

              if (element.get('DamagedItemsBarCode').value == resp.data) {
                AvailableItems.push(this.AddAvailabledItemArray(availableValue))
                DamagedItems.removeAt(j)
              }
              j++;
            })
          }
          countsheetArray.controls[index].get('Missing').setValue(this.GetAvailableItemFormArray(index).controls.filter(x => (x.get('AvailableItemsBarCodeMessageCode').value == 2)).length);
          countsheetArray.controls[index].get('Damaged').setValue(this.GetDamagedItemFormArray(index).controls.length);
          countsheetArray.controls[index].get('Actual').setValue(countsheetArray.controls[index].get('Required').value - (countsheetArray.controls[index].get('Missing').value + countsheetArray.controls[index].get('Damaged').value));
          this.GetCountSheetArray().controls[index].get('AvailableErrorCode').setValue(1);
        }
        else {
          this.GetCountSheetArray().controls[index].get('AvailableErrorCode').setValue(2);
        }
        this.GetCountSheetArray().controls[index].get('AvailableError').setValue(resp.message);
        event.target.value = null
      });
    }

  }
  OnAllDamagedChanged(event, index, InstrumentId) {
    let value = event.target.value.trim();
    let DamagedItems: FormArray = this.GetDamagedItemFormArray(index)
    let damagedFormvalue = DamagedItems.value
    for (let i = 0; i < damagedFormvalue.length; i++) {
      if (damagedFormvalue[i].SupplementryItemsBarCodeMessage != null && damagedFormvalue[i].DamagedItemsBarCode == value) {
        DamagedItems.controls[i].get('SupplementryItemsBarCodeMessage').setValue(null);
        DamagedItems.controls[i].get('SupplementryItemsBarCodeMessageCode').setValue(1);
        DamagedItems.controls[i].get('ReplacementBarCode').setValue(null);
      }
    }

    if (value.length > 0) {
      this.cssdService.VarifyInstrument(this.CurrentItemData.barcode, value, this.CurrentItemData.id, InstrumentId).subscribe(resp => {
        let countsheetArray: FormArray = this.GetCountSheetArray();
        if (resp.status == Status.Success) {
          let AvailableItems: FormArray = this.GetAvailableItemFormArray(index)
          let i = 0;
          AvailableItems.controls.forEach(element => {
            if (element.get('AvailableItemsBarCode').value == resp.data) {
              AvailableItems.removeAt(i);
            }
            i++;
          });
          let DamagedItems: FormArray = this.GetDamagedItemFormArray(index)
          let damagedValue = {
            "DamagedItemBarCode": resp.data,
            "DamagedItemBarCodeMessage": resp.message,
            "DamagedItemBarCodeMessageCode": 1,
            "ShowReplacement": true,
          }
          let value = this.SterilizationForm.value;
          let damageItems: any[] = value.CountSheet[index].DamagedItems;
          let alreadyExists = false;
          for (var x = 0; x < DamagedItems.length; x++) {
            if (DamagedItems[x].DamagedItemBarCode == damagedValue.DamagedItemBarCode) {
              alreadyExists = true;
              break;
            }
          }
          if (!alreadyExists) {
            this.GetDamagedItemFormArray(index).push(this.AddDamagedItemArray(damagedValue));
            this.GetCountSheetArray().controls[index].get('DamagedErrorCode').setValue(1);
          }
        }
        else {
          this.GetCountSheetArray().controls[index].get('DamagedErrorCode').setValue(2);

        }
        this.GetCountSheetArray().controls[index].get('DamagedError').setValue(resp.message);
        countsheetArray.controls[index].get('Missing').setValue(this.GetAvailableItemFormArray(index).controls.filter(x => (x.get('AvailableItemsBarCodeMessageCode').value == 2)).length);
        countsheetArray.controls[index].get('Damaged').setValue(this.GetDamagedItemFormArray(index).controls.length);
        countsheetArray.controls[index].get('Actual').setValue(countsheetArray.controls[index].get('Required').value - (countsheetArray.controls[index].get('Missing').value + countsheetArray.controls[index].get('Damaged').value));
      });
      event.target.value = null
    }
  }

  GetCountSheetArray(): FormArray {
    return this.SterilizationForm.get('CountSheet') as FormArray
  }
  GetAvailableItemFormArray(i): FormArray {
    return this.GetCountSheetArray().controls[i].get('AvailableItems') as FormArray
  }
  GetDamagedItemFormArray(i): FormArray {
    return this.GetCountSheetArray().controls[i].get('DamagedItems') as FormArray
  }
  OnAvailableReplacementBarCodeChange(event, iindex, jindex) {
    let value = event.target.value.trim();
    if (value.length > 0) {
      let alreadyScanned = false;
      if (value != null && value != '') {
        for (let i = 0; i < this.GetCountSheetArray().controls.length; i++) {
          let availableItemArray = this.SterilizationForm.value.CountSheet[i].AvailableItems as any[]
          let damagedItemArray = this.SterilizationForm.value.CountSheet[i].DamagedItems as any[]
          if (availableItemArray.find(x => x.AvailableItemsBarCode == value) != null) {
            alreadyScanned = true;
            this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Please Scan barcode of supplementry instruments');
            this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
          }
          else if (availableItemArray.find(x => x.ReplacementBarCode == value) != null && availableItemArray.indexOf(availableItemArray.find(x => x.ReplacementBarCode == value)) != jindex) {
            alreadyScanned = true;
            this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Instruments already scanned');
            this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
          }
          else if (damagedItemArray.find(x => x.DamagedItemsBarCode == value) != null) {
            alreadyScanned = true
            this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Please Scan barcode of supplementry instruments');
            this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
          }
          else if (damagedItemArray.find(x => x.ReplacementBarCode == value) != null && damagedItemArray.indexOf(damagedItemArray.find(x => x.ReplacementBarCode == value)) != jindex) {
            alreadyScanned = true;
            this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Instruments already scanned');
            this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
          }
        }
        if (alreadyScanned == false) {
          this.cssdService.GetItemRecordByBarCode(value).subscribe(resp => {
            if (resp.status == Status.Success) {
              if (resp.data.inventoryTypeId == this.CountSheetList[iindex].inventoryTypeId && resp.data.id == this.CountSheetList[iindex].id) {
                this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Item Verified');
                this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(1);
              }
              else {
                this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Wrong Item Scanned');
                this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
              }
            }
            else {
              this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue(resp.message);
              this.GetAvailableItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
            }
          })
        }
      }
    }
  }
  OnDamagedReplacementBarCodeChange(event, iindex, jindex) {
    let value = event.target.value.trim();
    if (value.length > 0) {
      let alreadyScanned = false;
      if (value != null && value != '') {
        for (let i = 0; i < this.GetCountSheetArray().controls.length; i++) {
          let availableItemArray = this.SterilizationForm.value.CountSheet[i].AvailableItems as any[]
          let damagedItemArray = this.SterilizationForm.value.CountSheet[i].DamagedItems as any[]
          if (availableItemArray.find(x => x.AvailableItemsBarCode == value) != null) {
            alreadyScanned = true;
            this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Please Scan barcode of supplementry instruments');
            this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
          }
          else if (availableItemArray.find(x => x.ReplacementBarCode == value) != null && availableItemArray.indexOf(availableItemArray.find(x => x.ReplacementBarCode == value)) != jindex) {
            alreadyScanned = true;
            this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Instruments already scanned');
            this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
          }
          else if (damagedItemArray.find(x => x.DamagedItemsBarCode == value) != null) {
            alreadyScanned = true
            this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Please Scan barcode of supplementry instruments');
            this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
          }
          else if (damagedItemArray.find(x => x.ReplacementBarCode == value) != null && damagedItemArray.indexOf(damagedItemArray.find(x => x.ReplacementBarCode == value)) != jindex) {
            alreadyScanned = true;
            this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Instruments already scanned');
            this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
          }
        }
        if (alreadyScanned == false) {
          this.cssdService.GetItemRecordByBarCode(value).subscribe(resp => {
            if (resp.status == Status.Success) {
              if (resp.data.inventoryTypeId == this.CountSheetList[iindex].inventoryTypeId && resp.data.id == this.CountSheetList[iindex].id) {
                this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Item Verified');
                this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(1);
              }
              else {
                this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue('Wrong Item Scanned');
                this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
              }
            }
            else {
              this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessage').setValue(resp.message);
              this.GetDamagedItemFormArray(iindex).controls[jindex].get('SupplementryItemsBarCodeMessageCode').setValue(2);
            }
          })
        }
      }
    }
  }

  OnAllAvailabeBarCodeScan(event) {
    if (event.target.value.length == 19) {
      this.OnAvailabeChange(event);
    }
  }
  keyDownAvailableFunction(event) {
    if (event.keyCode == 13) {
      this.OnAvailabeChange(event);        // rest of your code
    }
  }

  OnAvailabeChange(event: any): any {
    let value = event.target.value.trim();
    if (value.length > 0) {
      this.cssdService.VarifyInstrument(this.CurrentItemData.barcode, value, this.CurrentItemData.id).subscribe(resp => {
        let index = this.SterilizationForm.value.CountSheet.findIndex(x => x.InstrumentId == resp.data.parentId);
        let AvailableItems: FormArray = this.GetAvailableItemFormArray(index)
        let availableFormvalue = AvailableItems.value;
        for (let i = 0; i < availableFormvalue.length; i++) {
          if (availableFormvalue[i].SupplementryItemsBarCodeMessage != null && availableFormvalue[i].AvailableItemsBarCode == value) {
            AvailableItems.controls[i].get('SupplementryItemsBarCodeMessage').setValue(null);
            AvailableItems.controls[i].get('SupplementryItemsBarCodeMessageCode').setValue(1);
            AvailableItems.controls[i].get('ReplacementBarCode').setValue(null);
          }
        }
        let countsheetArray: FormArray = this.GetCountSheetArray();
        AvailableItems.controls.forEach(element => {

          if (element.get('AvailableItemsBarCode').value == resp.data.barCode) {
            element.get('AvailableItemsBarCodeMessage').setValue(resp.message);
            element.get('AvailableItemsBarCodeMessageCode').setValue(1)
            element.get('ShowReplacement').setValue(false);
            element.get('ReplacementBarCode').setValue(null);

          }
        });
        let availableValue = {
          "AvailableItemsBarCode": resp.data.barCode,
          "AvailableItemsBarCodeMessage": resp.message,
          "AvailableItemsBarCodeMessageCode": 1,
          "ShowReplacement": false,
        }
        let DamagedItems: FormArray = this.GetDamagedItemFormArray(index)
        if (DamagedItems.length > 0) {
          let j = 0;
          DamagedItems.controls.forEach(element => {

            if (element.get('DamagedItemsBarCode').value == resp.data.barCode) {
              AvailableItems.push(this.AddAvailabledItemArray(availableValue))
              DamagedItems.removeAt(j)
            }
            j++;
          })
        }
        countsheetArray.controls[index].get('Missing').setValue(this.GetAvailableItemFormArray(index).controls.filter(x => (x.get('AvailableItemsBarCodeMessageCode').value == 2)).length);
        countsheetArray.controls[index].get('Damaged').setValue(this.GetDamagedItemFormArray(index).controls.length);
        countsheetArray.controls[index].get('Actual').setValue(countsheetArray.controls[index].get('Required').value - (countsheetArray.controls[index].get('Missing').value + countsheetArray.controls[index].get('Damaged').value));
        this.GetCountSheetArray().controls[index].get('AvailableErrorCode').setValue(1);

        event.target.value = ''
      })
    }
  }

  OnAllDamagedBarCode(event) {
    if (event.target.value.length == 19) {
      this.OnDamageChanged(event);
    }
  }
  keyDownDamagedFunction(event) {
    if (event.keyCode == 13) {
      this.OnDamageChanged(event);
    }
  }

  OnDamageChanged(event) {
    let value = event.target.value.trim();
    if (value.length > 0) {
      this.cssdService.VarifyInstrument(this.CurrentItemData.barcode, value, this.CurrentItemData.id).subscribe((resp) => {
        let index = this.SterilizationForm.value.CountSheet.findIndex(x => x.InstrumentId == resp.data.parentId);
        let countsheetArray: FormArray = this.GetCountSheetArray();
        let DamagedItems: FormArray = this.GetDamagedItemFormArray(index);
        let damagedFormvalue = DamagedItems.value
        for (let i = 0; i < damagedFormvalue.length; i++) {
          if (damagedFormvalue[i].SupplementryItemsBarCodeMessage != null && damagedFormvalue[i].DamagedItemsBarCode == event.target.value.trim()) {
            DamagedItems.controls[i].get('SupplementryItemsBarCodeMessage').setValue(null);
            DamagedItems.controls[i].get('SupplementryItemsBarCodeMessageCode').setValue(1);
            DamagedItems.controls[i].get('ReplacementBarCode').setValue(null);
          }
        }
        let AvailableItems: FormArray = this.GetAvailableItemFormArray(index)
        let i = 0;
        AvailableItems.controls.forEach(element => {
          if (element.get('AvailableItemsBarCode').value == resp.data.barCode) {
            AvailableItems.removeAt(i);
          }
          i++;
        });
        let damagedValue = {
          "DamagedItemBarCode": resp.data.barCode,
          "DamagedItemBarCodeMessage": resp.message,
          "DamagedItemBarCodeMessageCode": 1,
          "ShowReplacement": true,
        }
        let value = this.SterilizationForm.value;
        let damageItems: any[] = value.CountSheet[index].DamagedItems;
        let alreadyExists = false;
        for (var x = 0; x < DamagedItems.length; x++) {
          if (damageItems[x].DamagedItemsBarCode == damagedValue.DamagedItemBarCode) {
            alreadyExists = true;
            break;
          }
        }
        if (!alreadyExists) {
          this.GetDamagedItemFormArray(index).push(this.AddDamagedItemArray(damagedValue));
          this.GetCountSheetArray().controls[index].get('DamagedErrorCode').setValue(1);
        }

        else {
          this.GetCountSheetArray().controls[index].get('DamagedErrorCode').setValue(2);
        }
        this.GetCountSheetArray().controls[index].get('DamagedError').setValue(resp.message);
        countsheetArray.controls[index].get('Missing').setValue(this.GetAvailableItemFormArray(index).controls.filter(x => (x.get('AvailableItemsBarCodeMessageCode').value == 2)).length);
        countsheetArray.controls[index].get('Damaged').setValue(this.GetDamagedItemFormArray(index).controls.length);
        countsheetArray.controls[index].get('Actual').setValue(countsheetArray.controls[index].get('Required').value - (countsheetArray.controls[index].get('Missing').value + countsheetArray.controls[index].get('Damaged').value));
        event.target.value = ''
      });

    }
  }

  OnAvailableReplacementBarCodeScan(event, i, j) {
    if (event.target.value.length == 19) {
      this.OnAvailableReplacementBarCodeChange(event, i, j);
    }
  }
  OnDamagedReplacementBarCodeScan(event, i, j) {
    if (event.target.value.length == 19) {
      this.OnDamagedReplacementBarCodeChange(event, i, j);
    }
  }

}


export class SterilizationFormData {
  LotNumber: string;
  OperatorBarCode: string;
  MachineBarCode: string;
  ItemData: any[];
  MachineType: string;
  Filename: string;
}