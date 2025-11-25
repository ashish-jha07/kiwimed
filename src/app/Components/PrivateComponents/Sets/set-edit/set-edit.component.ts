import { SetdetailCssdComponent } from './../../CSSD/connected-cssd/setdetail-cssd/setdetail-cssd.component';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { UserService } from '../../../../Services/user.service';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { CategoryService } from '../../../../Services/category.service';
import { SetService } from '../../../../Services/set.service';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { TypeaheadMatch, BsModalRef } from 'ngx-bootstrap';
import { MachineService } from '../../../../Services/machine.service';
import { DatePipe } from '@angular/common';
import { HomeService } from '../../../../Services/home.service';
import { ImageType } from '../../../../Models/ImageType';
import { NgxSpinnerComponent, NgxSpinnerService } from 'ngx-spinner';
import { runInThisContext } from 'vm';
import { Component, ViewChild, ElementRef, ChangeDetectorRef, OnInit, NgZone } from '@angular/core';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { combineLatest, Subscription } from 'rxjs';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { BsModalService, ModalDirective } from 'ngx-bootstrap/modal';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { TakePictureComponent } from '../../../../Containers/Container/take-picture/take-picture.component';
import { environment } from '../../../../../environments/environment';
declare var $: any;
@Component({
  selector: 'app-set-edit',
  templateUrl: './set-edit.component.html',
  styleUrls: ['./set-edit.component.css']
})
export class SetEditComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  
  @ViewChild('formFile') ifufile: ElementRef;
  @ViewChild('datePicker') datePicker: ElementRef;
  public endpointurl = environment.apiEndpoint;
  imgurl: string = 'assets/images/upload-files.png';
  statuslist: any[] = [];
  UserList: any[] = [];
  setEditForm: FormGroup;
  specifications: any[] = [];
  SetBarCode: string;
  PurchasedOn: Date;
  Specification;
  SetType: string;
  SetHistory: any[] = [];
  SetId: number;
  SelectedFiles: any[] = [];
  NewSelectedFiles: any[] = [];
  Noofinstrument;
  DepartmentList: any[] = [];
  Locations: any[] = [];
  CustomerList: any[] = [];
  selectedUser: any;
  VendorList: any[] = [];
  bsdatepickerConfig;
  maxdate = new Date();
  CurrentStatusId: any;
  StatusChanged: boolean;
  ShowLonerDetails: boolean = false;
  minmaxLendedDate: Date = new Date();
  ReceivedById: any;
  ReceivedByName: any;
  DetergentTypeList: any;
  DeconTypeList: any;
  eventid: number;
  temperature: string;
  printername: string;
  AssociationError: string;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  typeid: number;
  purchaesdByUser: any;
  Typeid: number;
  UserPermision: any;

  takePictureSubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  subscription: Subscription;
  image: any;
  isReceivedItem: boolean=false;
  isReadOnlyView : boolean;
  fileURL:string;
  statusId:any;
  settypelist: any;
  specificationlistList: any;
  UserPermisionButton:any;
  fileErrorMessage:string;
  constructor(private datePipe: DatePipe, private homeService: HomeService, private machineService: MachineService,
    private alert: CommonAlertService, private activeRoute: ActivatedRoute, private router: Router,
    private setService: SetService, private instrumentservice: InstrumentService,
    private zone: NgZone, private userservice: UserService,
    private formBuilder: FormBuilder, private categoryService: CategoryService,
    private loader: NgxSpinnerService, public homeservice: HomeService, private changeDetection: ChangeDetectorRef, private modalService: BsModalService,
    private utilities: UtilitiesService, private datepipe: DatePipe, private setservice: SetService,
    private fn: SingltonserviceService) {
    // this.UserPermision = fn.GetObjectByName('Sets');
    this.UserPermisionButton=fn.GetObjectByMenuName('Sets');
  }

  ngOnInit() {
    this.subscription = this.fn.GetItemClickedImage().subscribe(imageData => {
      this.SelectedFiles = []; //DG11192019
      imageData.image["isNewImage"] = true;
      this.image = imageData.image.imgUrl;
      this.SelectedFiles.push(imageData.image);
    });
    this.eventid = 2;
    this.typeid = 2;
    this.Typeid = 2;
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    const routeparams = this.activeRoute.snapshot.params;
    console.log(routeparams.id);
    this.SetId = routeparams.id;
    this.GetStatus();
    this.GetActiveUsers();
    this.GetDepartments();
    this.getAllSpecification();
    this.LoadForm();
    this.GetSetHistory();
    this.GetLocations();
    this.GetCustomers();
    this.GetVendors();
    this.GetSetRecordById();
    this.GetSetImages();
    this.setEditForm.disable();
    this.GetSettype();
    this.GetSpecification();
  }


  GetSetImages(): any {
   
    this.setService.GetSetImages(this.SetId).subscribe(resp => {
      if (resp.status == Status.Success) {
        debugger;
        var images = resp.data;
        this.image = resp.data[0].imageName;
        if (images != null) {
          images.forEach(element => {
            this.NewSelectedFiles.push({
              lastModified: "",
              lastModifiedDate: null,
              name: element.imageName,
              size: "",
              type: "",
              webkitRelativePath: "",
              imgUrl: "",
              id: element.imageId
            })
          });
          this.NewSelectedFiles.forEach(element => {

            this.homeService.GetImageUrl(ImageType.Set, element.name).subscribe((resp) => {
              if (resp.status == Status.Success) {
                
                this.image = resp.data;
              }
            })
            //var newFile = this.dataURLtoFile(element.name, "set")

            //newFile["imgUrl"] = element.name;
            //newFile["id"] = element.id;
            //this.SelectedFiles.push(newFile);
          });
        }
      }
      else {

      }
    })
  }

  dataURLtoFile(dataurl, filename) {
    if (dataurl) {
      var arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
        bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new File([u8arr], filename, { type: mime });
    }
    return null;
  }


  viewSetInstrument() {
    if (this.isReceivedItem) {
      const initialState = {
        setId: this.SetId
      };
      this.bsModalRefDiscard = this.modalService.show(SetdetailCssdComponent, { initialState, class: 'modal-lg modal-80' });
    } else {
      this.router.navigateByUrl("/private/viewinstrument/" + this.SetId);
    }
  }

  onSelectDepartment(){}
  
  GetVendors(): any {
    this.machineService.GetVendors().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.VendorList = resp.data;
      }
      else {
        this.VendorList = [];
      }
    })
  }


  onValueChange() {
    if (this.setEditForm.get('Purchasedon').valid && this.setEditForm.get('Purchasedon').value != null && this.setEditForm.get('Purchasedon').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide

      ).subscribe(() => this.changeDetection.markForCheck());

      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          let dateValue: Date = this.setEditForm.get('Purchasedon').value;

          var hrs = this.homeService.CurrentTime.hrs;
          var min = this.homeService.CurrentTime.min;

          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.setEditForm.get('Purchasedon').setValue(dateValue);

          this.datePicker.nativeElement.value = this.datepipe.transform(dateValue, 'dd-MM-yyyy hh:mm aa');
        })
      );

      this.bsTimePickedModal = this.modalService.show(TimePickComponent
        , {
          class: 'time_picker_model', backdrop: true,
          ignoreBackdropClick: true, keyboard: false
        });
    }
  }

  OnSetTypeChange() {
    if (this.setEditForm.get('SetType').valid) {
      let value = this.setEditForm.get('SetType').value;
      if (value == '2') {
        this.setEditForm.get('LoanFrom').setValidators(Validators.required);
        this.setEditForm.get('LoanOn').setValidators(Validators.required);
        this.ShowLonerDetails = true;
      }
      else {
        this.setEditForm.get('LoanFrom').setValidators(null);
        this.setEditForm.get('LoanOn').setValidators(null);
        this.ShowLonerDetails = false;
      }
      this.setEditForm.get('LoanFrom').updateValueAndValidity();
      this.setEditForm.get('LoanOn').updateValueAndValidity();
    }
  }

  fileURLl
  ifuuFileName
  GetSetRecordById(): any {
    this.setService.GetSetRecordById(this.SetId).subscribe(resp => {
      this.isReceivedItem = resp.data.isReceivedItem;

      if (resp.status == Status.Success) {
        this.setEditForm.get('AssociationId').setValue(resp.data.associationId);
        this.setEditForm.get('SerialNo').setValue(resp.data.serialNumber);
        this.setEditForm.get('Department').setValue(resp.data.department);
        this.setEditForm.get('Dimension').setValue(resp.data.dimension);
        this.setEditForm.get('Location').setValue(resp.data.location);
        this.setEditForm.get('RackNo').setValue(resp.data.rackNo);
        this.setEditForm.get('ShelfNo').setValue(resp.data.shelfNo);
        this.setEditForm.get('Customer').setValue(resp.data.customer);
        this.setEditForm.get('Indicatorrequired').setValue(resp.data.indicatorRequired);
        this.setEditForm.get('IndicatorType').setValue(resp.data.indicatorType);
        this.setEditForm.get('DeconIndicatorRequired').setValue(resp.data.deconIndicatorRequired);
        this.setEditForm.get('DeconIndicatorType').setValue(resp.data.deconIndicatorType);
        this.setEditForm.get('Name').setValue(resp.data.name);
        this.setEditForm.get('Description').setValue(resp.data.description);
        this.setEditForm.get('Vendor').setValue(resp.data.vendorName);
        this.setEditForm.get('Vendorcatlogno').setValue(resp.data.vendorCatelogNo);
        this.setEditForm.get('Purchasedby').setValue(resp.data.purchasedByName);
        this.setEditForm.get('Purchasedon').setValue((resp.data.purchasedOn !== null && resp.data.purchasedOn != "") ? new Date(resp.data.purchasedOn) : null);
        this.setEditForm.get('Cost').setValue(resp.data.cost);
        this.setEditForm.get('Status').setValue(resp.data.statusId);
        this.setEditForm.get('Expiry').setValue(resp.data.expiryType.toString());
        this.setEditForm.get('Weightingrams').setValue(resp.data.weight);
        this.eventid = resp.data.expiryType;
        this.setEditForm.get('Enterexpiryvalue').setValue(resp.data.expiryValue);
        this.setEditForm.get('SetType').setValue(resp.data.typeId);
        this.setEditForm.get('SpecificationId').setValue(resp.data.specificationId);
       
       
        this.SetType = resp.data.setTypeName;
        this.Specification = resp.data.specificationName;
        this.PurchasedOn = resp.data.purchasedOn;
        this.SetBarCode = resp.data.barCode;
        this.Noofinstrument = resp.data.noOfInstruments;
        this.selectedUser = resp.data.purchasedBy;
        this.CurrentStatusId = resp.data.statusId;
        this.temperature = resp.data.temperature;
        this.statusId=resp.data.statusId;
        this.homeService.getPrinterName(3, this.temperature).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.printername = resp.data;
          }
        })
        this.zone.run(() => {
          this.SetBarCode = resp.data.barCode;
        })
        if (resp.data.typeId == 2) {
          this.setEditForm.get('LoanFrom').setValue(resp.data.setOwner);
          this.setEditForm.get('LoanOn').setValue((resp.data.loanOn != null && resp.data.loanOn != '') ? new Date(resp.data.loanOn) : null);
          this.setEditForm.get('ReturnDate').setValue((resp.data.expectedReturnDate != null && resp.data.expectedReturnDate != '') ? new Date(resp.data.expectedReturnDate) : null);
          this.setEditForm.get('ReceivedBy').setValue(resp.data.receivedByName);
          this.ReceivedByName = resp.data.receivedByName;
          this.ReceivedById = resp.data.receivedBy;
          this.ShowLonerDetails = true;
        }
        this.setEditForm.get('DetergentType').setValue(resp.data.detergentTypeId);
        this.setEditForm.get('Decontype').setValue(resp.data.deConTypeId);
        this.setEditForm.get('Passthrough').setValue(resp.data.passthrough);
        this.setEditForm.get('Fastrack').setValue(resp.data.fastrack);
        this.setEditForm.get('TempOfWater').setValue(resp.data.tempofWater);
        this.setEditForm.get('DeconIndicatorType').setValue(resp.data.deconIndicatorType);
        this.setEditForm.get('DeconIndicatorRequired').setValue(resp.data.deconIndicatorRequired);
        this.setEditForm.get('DisinfectionType').setValue(resp.data.disinfectionType);
        this.setEditForm.get('IsUltrasonic').setValue(resp.data.isUltrasonic);
        this.setEditForm.get('UltrIndicatorrequired').setValue(resp.data.ultrIndicatorrequired);
        this.setEditForm.get('UltrIndicatorType').setValue(resp.data.ultrIndicatorType);
        this.setEditForm.get('OneSourceIFUURL').setValue(resp.data.oneSourceIFUURL);
   debugger
        this.setEditForm.get('SetSpecialInstruction').setValue(resp.data.specialInstruction);
        this.setEditForm.get('SpecialInstruction').setValue(resp.data.denSpecialInstruction);

        this.setEditForm.get('IFUType').setValue(resp.data.ifuType);
        this.fileURL=resp.data.oneSourceIFUURL;
        // if(this.fileURL!=null && this.fileURL!="")
        // {
        //   this.fileURL=this.fileURL.length>20?this.fileURL.substring(0,20)+"..":this.fileURL;
        // }
        debugger
        if(resp.data.ifuType == 2){
          this.fileURL=resp.data.oneSourceIFUURL;
        if(this.fileURL!=null && this.fileURL!="")
        {
          if(this.fileURL.includes('-')){
          let fileName =this.fileURL.split('-')
          this.ifuuFileName= fileName[0]
          } else if(!this.fileURL.includes('-')){
            let fileName =this.fileURL.split('.')
            this.ifuuFileName= fileName[0]
          }
        }

      } else if(resp.data.ifuType == 1){
        this.fileURLl=resp.data.oneSourceIFUURL;
      }


        this.UltrasonicIndicatorRequiredChanged(resp.data.ultrIndicatorrequired);
        this.uncheck(resp.data.deconIndicatorRequired);
      }
    })
  }

 

  selected() {
    this.setEditForm.get('Enterexpiryvalue').setValue("INDEFINITE SHELF LIFE UNTIL DAMAGED OR OPENED OR WET");
    this.eventid = 2;
    this.setEditForm.get('Enterexpiryvalue').setValidators(Validators.required);
    this.setEditForm.get('Enterexpiryvalue').updateValueAndValidity();
  }
  unselected() {
    this.setEditForm.get('Enterexpiryvalue').setValue(null);
    this.eventid = 1;
    this.setEditForm.get('Enterexpiryvalue').setValidators(Validators.required);
    this.setEditForm.get('Enterexpiryvalue').updateValueAndValidity();
  }
  uncheck(event) {
    if (event == false) {
      this.typeid = 2;
      // this.setaddForm.get('DeconIndicatorType').reset();
      this.setEditForm.get('DeconIndicatorType').setValidators(null);
      this.setEditForm.get('DeconIndicatorType').updateValueAndValidity();

    }
    else {
      this.typeid = 1;
      this.setEditForm.get('DeconIndicatorType').setValidators(Validators.required);
      this.setEditForm.get('DeconIndicatorType').updateValueAndValidity();
    }

  }
  unchecked(event) {
    if (event == false) {
      this.Typeid = 2;
      // this.setaddForm.get('DeconIndicatorType').reset();
      this.setEditForm.get('IndicatorType').setValidators(null);
      this.setEditForm.get('IndicatorType').updateValueAndValidity();

    }
    else {
      this.Typeid = 1;
      this.setEditForm.get('IndicatorType').setValidators(Validators.required);
      this.setEditForm.get('IndicatorType').updateValueAndValidity();
    }

  }
  GetDetergentType(): any {
    this.homeservice.GetDetergentTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.DetergentTypeList = resp.data;
      }
      else {
        this.DetergentTypeList = [];
      }
    })
  }
  GetDeconType(): any {
    this.homeservice.GetDeconTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.DeconTypeList = resp.data;
      }
      else {
        this.DeconTypeList = [];
      }
    })
  }


  GetCustomers(): any {
    this.setService.GetCustomers().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.CustomerList = resp.data;
      }
      else {
        this.CustomerList = [];
      }
    })
  }

  GetLocations(): any {
    this.homeservice.getAllLocationsForDropDown().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.Locations = resp.data;
      }
      else {
        this.Locations = [];
      }
    })
  }


  GetDepartments(): any {
    this.setService.GetDepartments().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.DepartmentList = resp.data;
      }
      else {
        this.DepartmentList = [];
      }
    })
  }


  GetSetHistory(): any {
    this.setService.GetStatusHistory(this.SetId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.SetHistory = resp.data;
      }
      else {
        this.SetHistory = [];
      }
    })
  }


  OnStatusChange() {
    let status = this.setEditForm.get('Status').value;
    if (status != this.CurrentStatusId) {
      this.StatusChanged = true;
      this.setEditForm.get('Reason').setValidators(Validators.required);
      this.setEditForm.get('Reason').updateValueAndValidity();
    }
    else {
      this.StatusChanged = false;
      this.setEditForm.get('Reason').setValidators(null);
      this.setEditForm.get('Reason').updateValueAndValidity();
    }
  }


  LoadForm(): any {
    this.setEditForm = this.formBuilder.group({
      SetType: [null, Validators.required],
      AssociationId: [null],
      SerialNo: [null],
      Department: [null],
      Dimension: [null],
      Location: [null],
      RackNo: [null],
      ShelfNo: [null],
      Customer: [null],
      Indicatorrequired: [false],
      IndicatorType: [null],
      Name: [null, Validators.required],
      Description: [null],
      Vendor: [null],
      Vendorcatlogno: [null],
      Purchasedby: [null],
      Purchasedon: [null],
      Cost: [null],
      Status: [null],
      Expiry: [null, Validators.required],
      Enterexpiryvalue: [null, Validators.required],
      Weightingrams: [null],
      Reason: [null, Validators.nullValidator],
      DetergentType: [0],
      Decontype: [0],
      Passthrough: [false],
      Fastrack: [false],
      TempOfWater: [''],
      DeconIndicatorType: [null],
      DeconIndicatorRequired: [false],
      LoanFrom: [null],
      LoanOn: [null],
      ReturnDate: [null],
      ReceivedBy: [null],
      DisinfectionType: [1],
      IsUltrasonic: [null],
      UltrIndicatorrequired: [false],
      UltrIndicatorType: [null],
      OneSourceIFUURL: [''],
      
      IFU:[''],
      IFUType:['1'],
      IFUfile:[''],
      SetSpecialInstruction:[],
      SpecialInstruction:[],
      BiologicalIndicatorrequired:[],
      SpecificationId: [null, Validators.required]
      
    });
  }


  GetSpecification(): any {
    this.categoryService.getAllSpecification().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.specificationlistList = resp.data;
      }
      else {
        this.specificationlistList = [];
      }
    })
  }

  UltrasonicIndicatorRequiredChanged(event) {
    if (event == false) {
      this.setEditForm.get('UltrIndicatorType').setValidators(null);
    }
    else {
      this.setEditForm.get('UltrIndicatorType').setValidators(Validators.required);
    }
    this.setEditForm.get('UltrIndicatorType').updateValueAndValidity();
  }
  IsUltrasonicChanged(val) {
    if (val == false) {
      this.setEditForm.get('UltrIndicatorType').setValue(null);
      this.setEditForm.get('UltrIndicatorrequired').setValue(false);
      // this.UltrasonicIndicatorRequiredChanged(false);
    }
  }
  DisinfectionTypeChange() {
    this.uncheck(false);
  }
  GetStatus(): any {
    this.setService.GetSetStatus().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.statuslist = resp.data;
      }
      else {
        this.statuslist = [];
      }
    })
  }
  GetActiveUsers(): any {
    let module = this.SetId != null ? "S" : '';
    let InstrumentId = this.SetId != null ? this.SetId : '';
    this.userservice.getActiveEditUsers(module, InstrumentId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.UserList = resp.data;
        if (this.selectedUser != null && this.selectedUser != '') {
          this.purchaesdByUser = this.UserList.find(x => x.id == this.selectedUser).name;
        }
      }
    })
  }
  OnPurchasedByChange(event) {
    if (!this.UserList.includes(event)) {
      this.setEditForm.get('Purchasedby').setValue(null);
    }
  }
  getAllSpecification(): any {
    this.categoryService.getAllSpecification().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.specifications = resp.data;
      }
      else {
        this.specifications = []
      }
    })
  }
  OnFileChange() {
    var files: FileList = this.file.nativeElement.files;
    if (files != null && files.length > 0) {
      for (var i = 0; i < files.length; i++) {
        if (files[i].type == 'image/png' || files[i].type == 'image/jpg' || files[i].type == 'image/gif' || files[i].type == 'image/jpeg') {
          this.SelectedFiles.push(files[i]);
        }
      }
    }
    if (this.SelectedFiles.length > 0) {
      this.SelectedFiles.forEach((ele: any) => {
        if (ele.id == null) {
          var reader = new FileReader();
          reader.onloadend = () => {
            ele.imgUrl = reader.result.toString();
          }
          reader.readAsDataURL(ele);
        }
      })
    }
  }
  removeFile() {
    debugger
    let file = this.SelectedFiles[0];
    //this.SelectedFiles.splice(this.SelectedFiles.indexOf(file), 1);
    if (file && !file.isNewImage) {
      if (file.id != null && file.id != '') {
        this.setService.DeleteImage(file.id, this.SetId, file.name).subscribe(resp => {
          debugger
          this.SelectedFiles.splice(0, 1);
          this.image = '';
          if (resp.status == Status.Success) {
          }
        })
      }
    }
    else {
      this.SelectedFiles.splice(0, 1);
      this.image = '';
    }
  }
  GetSettype(): any {
    this.setservice.GetSetType().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.settypelist = resp.data;
      }
      else {
        this.settypelist = [];
      }
    })
  }


  Save() {
    debugger
    this.setEditForm.get('Passthrough').enable();
    this.setEditForm.get('Status').enable();
    this.setEditForm.get('Weightingrams').enable();
    this.setEditForm.get('SpecificationId').enable();
    if (this.setEditForm.valid) {
      let value = this.setEditForm.value;

      if (value.UltrIndicatorType == "null" || value.UltrIndicatorType == null)
        value.UltrIndicatorType = "";

      if (value.DeconIndicatorType == "null" || value.DeconIndicatorType == null)
        value.DeconIndicatorType = "";

      //if (value.Cost != 0.00 && value.Enterexpiryvalue != 0 && value.Weightingrams != 0) {
        this.loader.show();
        debugger
        let formdata = new FormData();
        if (this.SelectedFiles.length > 0) {
          for (var i = 0; i < this.SelectedFiles.length; i++) {
            if (this.SelectedFiles[i]["isNewImage"] == true)
              formdata.append("files", this.SelectedFiles[i], this.SelectedFiles[i].name)
          }
        }
        

        value.SetId = this.SetId;
        value.Purchasedby = this.selectedUser;
        value.Purchasedon = value.Purchasedon != null && value.Purchasedon != '' ? this.datePipe.transform(value.Purchasedon, this.homeService.SystemDateFormats.serverDateFormat) : null;
        value.ReceivedBy = this.ReceivedById;
        value.statusId = this.statusId;
        value.Status=this.statusId;
        if (this.ShowLonerDetails == true) {
          value.LoanOn = value.LoanOn != null && value.LoanOn != "" ? this.datePipe.transform(value.LoanOn, this.homeService.SystemDateFormats.serverDateFormat) : null;
          value.ReturnDate = value.ReturnDate != null && value.ReturnDate != "" ? this.datePipe.transform(value.ReturnDate, this.homeService.SystemDateFormats.serverDateFormat) : null;
        }
        for (var key in value) {
          if (value[key] == null) {
            continue;
          }
          formdata.append(key, value[key]);
        }
        if(this.image==null || this.image==""){
          formdata.append("Image","");
        }
        this.setService.UpdateSet(formdata).subscribe(resp => {
          
          this.loader.hide();
          if (resp.status == Status.Success) {
            this.alert.ShowSuccessAlert(resp.message);
            this.router.navigateByUrl('/private/sets')
          }
          else {
            this.alert.ShowErrorAlert(resp.message);
          }
        })
      //}
    }
    else {
      let obj = this.setEditForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }
  Cancel() {
    this.setEditForm.reset();
    this.router.navigateByUrl("/private/sets");
  }


  DeleteConfirm(){
    $('#discardconfirm').modal('show');
  }
  delete() {
    this.loader.show();
    this.setservice.deleteset(this.SetId).subscribe(resp => {
      if (resp.status == Status.Success) {
        $('#discardconfirm').modal('hide');
        this.alert.ShowSuccessAlert(resp.message);
        this.router.navigateByUrl("/private/sets");
        
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
      this.loader.hide();
    })

  }
  onSelectPurchasedBy(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
  }
  OnAssociationChange() {
    let value = this.setEditForm.get('AssociationId').value;
    if (this.setEditForm.get('AssociationId').valid && value != null && value != '') {
      this.homeservice.checkAssociationId(value, this.SetId).subscribe(resp => {
        if (resp.status == Status.Warning) {
          if (resp.data == true) {
            this.AssociationError = resp.message;
          }
        }
      })
    }
  }
  TakePicture() {
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.takePictureSubscription.push(
      this.modalService.onHide.subscribe(() => {
      })
    );

    const initialState = {
      header: "Take Picture",
      itemId: "",
      outputAsBase64: false,
    };
    this.bsModalRefDiscard = this.modalService.show(TakePictureComponent, { initialState, class: 'add_incident_modal modal-lg' });
  }



  EditMode() {
    this.isReadOnlyView = true;
    this.setEditForm.enable();
    this.setEditForm.get('Passthrough').disable();
    this.setEditForm.get('Status').disable();
    this.setEditForm.get('SpecificationId').disable();
  }


  changeIFU(value:any){
    
    this.setEditForm.get('OneSourceIFUURL').setValue('');
    this.setEditForm.get('IFUType').setValue(value);
    this.fileErrorMessage = ""
  }


  upload(event: any) {
    if(event.target.files[0].size > 20971520){
      this.ifufile.nativeElement.value = ''
      this.fileErrorMessage = "* File Size is too large, please upload file of size up to 20 MB"
      return 
    }
    
    this.fileErrorMessage = ""
    if (event.target.files.length > 0) {
      this.setEditForm.patchValue({
        IFUfile: event.target.files[0],
      })
    }
  }
  downloadifuurl(url){
    window.open(url,"_blank")
  }
  downloadFileDoc(file) {
    window.open(this.endpointurl + "/home/getdownloadfileset?fileName=" + file, "_blank");   
   }
   
}
