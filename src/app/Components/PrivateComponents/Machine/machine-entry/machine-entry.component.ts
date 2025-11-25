
import { MachineService } from '../../../../Services/machine.service';
import { Status } from '../../../../Models/response-model';
import { BsDatepickerConfig, } from 'ngx-bootstrap/datepicker';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { UserService } from '../../../../Services/user.service';
import { TypeaheadMatch } from 'ngx-bootstrap';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BsModalService, BsModalRef, ModalDirective } from 'ngx-bootstrap/modal';
import { MachineMaintenanceEntryModalComponent } from '../machine-maintenance-entry-modal/machine-maintenance-entry-modal.component';
import { combineLatest, Subscription, Observable } from 'rxjs';
import { CategoryService } from '../../../../Services/category.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { environment } from '../../../../../environments/environment';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, NgZone, AfterViewInit } from '@angular/core';
import { HomeService } from '../../../../Services/home.service';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { MachineMaintenanceEditModalComponent } from '../machine-maintenance-edit-modal/machine-maintenance-edit-modal.component';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { TakePictureComponent } from '../../../../Containers/Container/take-picture/take-picture.component';
import { ImageType } from '../../../../Models/ImageType';

declare var $: any;
@Component({
  selector: 'app-machine-entry',
  templateUrl: './machine-entry.component.html',
  styleUrls: ['./machine-entry.component.css']
})
export class MachineEntryComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  @ViewChild('ifufilemachine') ifufilemachine: ElementRef;

  @ViewChild('datePicker') datePicker: ElementRef;
  public endpointurl = environment.apiEndpoint;
  takePictureSubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  subscriptions: Subscription[] = [];
  printername: string;
  maxPPMDate: any;
  StatusList: any[] = [];
  bsdatepickerConfig: Partial<BsDatepickerConfig>;
  machineForm: FormGroup;
  customSelected: string;
  UserList: any[] = [];
  barCode: string
  selectedUser: any;
  purchaesdByUser: string;
  machineId: any;
  vendorsList: any[] = [];
  maintenanceList: any[] = [];
  bsModalRef: BsModalRef;
  specifications: any[] = [];
  machineTypes: any[] = [];
  minPPMDate: Date = new Date();
  maxLastDate: Date = new Date;
  madPurchaseDate: Date = new Date();
  imgurl: string = 'assets/images/upload-files.png';
  oldurl: string;
  minDate: Date;
  showReason: boolean = false;
  CurrentStatus: any;
  MachineError: string;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  bsdatepickerConfig1: Partial<BsDatepickerConfig>;
  showmaxerror: boolean = false;
  maintenanceEdit: any;
  UserPermision: any;
  subscription: Subscription;
  SelectedFiles: any[] = [];
  imageName: string;
  Files: any = [];
  isDirty: boolean = true;
  ishideSterilization: boolean = false;
  ishideMaxWeight: boolean = false;
  cansubmit: any = true;
  cyclebarCode: string;
  cycleList: any;
  isHideCycleSection: boolean = true;
  machinetypeid: any;
  issubmitted: boolean = false;
  duplicateerrormessage: string;
  purchasedByManualUser: string;
  ifufilename: string;
  fileURL: string;
  machineerrormessage;
  UserPermisionButton: any;
  fileErrorMessage: any;
  btnHide = false;
  // UserPermisionButton:any;
  // fileErrorMessage:any;
  ifuuFileName: any;
  constructor(private alertservice: CommonAlertService, private machineService: MachineService, private formBuilder: FormBuilder,
    private datepipe: DatePipe, private userservice: UserService, private alertService: CommonAlertService,
    private router: Router, private route: ActivatedRoute, private modalService: BsModalService, private changeDetection: ChangeDetectorRef, private categoryService: CategoryService,
    private zone: NgZone, private loader: NgxSpinnerService, public homeService: HomeService,
    private utilities: UtilitiesService,
    private fn: SingltonserviceService

  ) {
    // this.UserPermision = this.fn.GetObjectByName("Machines");
    debugger
    this.UserPermisionButton = fn.GetObjectByMenuName('Machines');
    debugger
    this.minDate = new Date();
    this.minDate.setDate(this.minDate.getDate() - 365 * 100);
    this.route.queryParams.subscribe(params => {
      this.machineId = params["machineId"];
      this.GetActiveEditUsers();
      if (this.machineId != "" && this.machineId != null) {
        this.LoadFormValue();
        this.GetMachineMaintenanceData();
      }
    });
  }
  ngOnInit() {
    this.AddImageSubscribe();
    this.bsdatepickerConfig1 = Object.assign({}, { containerClass: 'theme-dark-blue' });
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    this.GetPrinterName();
    this.CreateForm();
    //  this.GetActiveUsers();
    this.GetMachineStatus();
    this.GetVendors();
    this.updateFormValidity();
    this.getAllSpecification()
    this.getMachineTypes();
    if (this.machineId == null || this.machineId == undefined) {
      this.isHideCycleSection = false;
    }



  }
  GetPrinterName(): any {
    this.homeService.getPrinterName(3, '').subscribe(resp => {
      if (resp.status == Status.Success) {
        this.printername = resp.data;
      }
    })
  }

  GetMachineMaintenanceData(): any {
    this.machineService.GetMachineMaintenanceDate(this.machineId).subscribe(resp => {
      if (resp.status == Status.Success) {

        this.maintenanceList = resp.data;
        console.log(this.maintenanceList)
      }
    })
  }
  downloadFile(file) {
    window.open(this.endpointurl + "/home/getDocument?type=4&filename=" + file, "_blank");
  }
  GetVendors(): any {
    this.machineService.GetVendors().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.vendorsList = resp.data;
      }
      else {
        this.vendorsList = [];
      }
    })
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

  AddImageSubscribe() {
    this.subscription = this.fn.GetItemClickedImage().subscribe(imageData => {
      this.Files = [];
      this.Files.push(imageData.image);
      console.log(imageData);
      this.imgurl = imageData.image.imgUrl;
    });
  }
  RemoveImage() {
    this.Files = [];
    this.imgurl = "";
    this.imageName = null;
  }
  fileURLl
  LoadFormValue(): any {
    this.machineService.GetMachineById(this.machineId).subscribe(resp => {
      if (resp.status == Status.Success) {
        debugger;
        //    console.log("resp- "+resp.data.purchasedBy);
        //  console.log(resp.data)
        this.isDirty = false;
        this.machineForm.get('AssociationId').setValue(resp.data.associationId)
        this.barCode = resp.data.barCode;
        this.machineForm.get('Cost').setValue(resp.data.cost)
        this.machineForm.get('Description').setValue(resp.data.description)
        this.machineForm.get('Name').setValue(resp.data.name)
        this.machineForm.get('PurchasedOn').setValue(resp.data.purchasedOn != null && resp.data.purchasedOn != '' ? new Date(resp.data.purchasedOn) : null)
        this.machineForm.get('SerialNumber').setValue(resp.data.serialNumber)
        this.machineForm.get('SpecificationId').setValue(resp.data.specificationId)
        this.machineForm.get('MachineTypeId').setValue(resp.data.machineTypeId)
        this.machineForm.get('StatusId').setValue(resp.data.statusId)
        this.machineForm.get('VendorCatelogNo').setValue(resp.data.vendorCatelogNo)
        this.machineForm.get('VendorName').setValue(resp.data.vendorName)
        this.machineForm.get('PPMReminderInterval').setValue(resp.data.ppmReminderInterval);
        this.machineForm.get('MaxAllowedWeight').setValue(resp.data.maxAllowedWeight);
        this.machineForm.get('OneSourceIFUURL').setValue(resp.data.oneSourceIFUURL);

        if (resp.data.ifuType == 2) {
          this.fileURL = resp.data.oneSourceIFUURL;
          if (this.fileURL != null && this.fileURL != "") {
            if (this.fileURL.includes('-')) {
              let fileName = this.fileURL.split('-')
              this.ifuuFileName = fileName[0]
            } else if (!this.fileURL.includes('-')) {
              let fileName = this.fileURL.split('.')
              this.ifuuFileName = fileName[0]
            }
          }
        } else if (resp.data.ifuType == 1) {
          this.fileURLl = resp.data.oneSourceIFUURL;
        }
        this.machineForm.get('IFUType').setValue(resp.data.ifuType);
        this.CurrentStatus = resp.data.statusId
        this.selectedUser = resp.data.purchasedBy;
        this.imageName = resp.data.imageName;
        this.ifufilename = resp.data.oneSourceIFUURL;
        this.cansubmit = false;
        this.machineForm.get('SpecificationId').disable();
        this.cycleList = resp.data.machineCycleViewModelList;
        this.patchResultList(this.cycleList)
        this.isHideCycleSection = true;

        this.machineForm.disable();

        if (this.UserList.find(x => x.id == resp.data.purchasedBy))
          this.purchaesdByUser = this.UserList.find(x => x.id == resp.data.purchasedBy).name;
        this.LoadImage();
        //this.LoadIFUFile();
        // console.log("Step1-"+this.selectedUser +"  pBy-"+resp.data.purchasedBy)
        this.zone.run(() => {
          this.barCode = resp.data.barCode;
        })
        this.OnChangeMachineType();


      }
    })
  }

  patchResultList(cycleList) {
    debugger
    let control = (this.machineForm.controls.cyclelist as FormArray).reset();

    cycleList.forEach((x, index) => {

      // this.at(index)
      (this.machineForm.controls.cyclelist as FormArray).push(this.formBuilder.group({
        cycleId: x.cycleId,
        cycle: x.cycle,
        cycleName: x.cycleName,
        cycleTime: x.cycleTime,
        cyclebarCode: x.barCode
      }));
    });

    if (cycleList.length >= 1)
      (this.machineForm.controls.cyclelist as FormArray).removeAt(0)
  }

  LoadImage(): any {
    this.homeService.GetImageUrl(ImageType.MachineInventory, this.imageName).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgurl = resp.data;
      }
    })
  }
  // LoadIFUFile():any{
  //   this.homeService.GetImageUrl(ImageType.MachineInventory, this.ifufilename).subscribe(resp => {
  //     debugger
  //     if (resp.status == Status.Success) {
  //       this.fileURL = resp.data;
  //     }
  //   })
  // }
  // GetActiveUsers(): any {
  //   this.userservice.getActiveUsers().subscribe(resp => {
  //     if (resp.status == Status.Success) {
  //       this.UserList = resp.data;
  //       if (this.selectedUser != null && this.selectedUser != '') {
  //         this.purchaesdByUser = this.UserList.find(x => x.id == this.selectedUser).name;
  //       }
  //     }
  //   })
  // }
  GetActiveEditUsers(): any {
    let module = this.machineId != null ? "M" : '';
    let machineId = this.machineId != null ? this.machineId : '';
    this.userservice.getActiveEditUsers(module, machineId).subscribe(resp => {
      //console.log("1")
      if (resp.status == Status.Success) {
        console.log("Success")
        this.UserList = resp.data;
        console.log("selected user-" + this.selectedUser)
        if (this.selectedUser != null && this.selectedUser != '') {
          //console.log("3")
          this.purchaesdByUser = this.UserList.find(x => x.id == this.selectedUser).name;
          // console.log(this.purchaesdByUser)
        }
      }
    })
  }
  onSelectPurchasedBy(event: TypeaheadMatch) {
    debugger
    this.selectedUser = event.item.id;
  }
  CreateForm(): any {
    this.machineForm = this.formBuilder.group({
      AssociationId: [null],
      SerialNumber: [null],
      Name: [null, Validators.required],
      SpecificationId: [null, Validators.required],
      MachineTypeId: [null, Validators.required],
      VendorName: [null],
      VendorCatelogNo: [null],
      PurchasedBy: [null],
      PurchasedOn: [null],
      Cost: [null],
      StatusId: [1, Validators.required],
      Reason: [null],
      Description: [null],
      PPMReminderInterval: [null],
      // LastPPMDate:   [null, Validators.required],
      NextPPMDate: [null],
      // PPMNotes:  [null,Validators.required],
      IsActive: [false],
      MaxAllowedWeight: [null, Validators.required],
      OneSourceIFUURL: [''],
      IFUType: ['1'],
      IFUfile: [],
      PurchaseByManualUser: [''],
      cyclelist: this.formBuilder.array([
        this.formBuilder.group({
          cyclebarCode: [],
          cycleId: [],
          cycle: ['', Validators.required],
          cycleName: ['', Validators.required],
          cycleTime: ['', Validators.required]
        })
      ])

    })
  }
  OnChangeMachineType() {

    var machineType = this.machineForm.get('MachineTypeId').value;
    this.machinetypeid = machineType;
    debugger
    if (machineType == 1) {
      this.machineForm.get('SpecificationId').setValidators(Validators.required);
      this.machineForm.get('MaxAllowedWeight').setValidators(Validators.required);
      this.machineForm.get('MachineTypeId').setValidators(Validators.required);
      this.machineForm.get('SpecificationId').updateValueAndValidity();
      if (this.cansubmit == true) {
        this.machineForm.get('SpecificationId').enable();
      }

      this.ishideSterilization = true;
      this.ishideMaxWeight = true;
      this.setValidation();
      debugger
      if (this.programablecyclelists != null && this.programablecyclelists.value != null && this.programablecyclelists.value.length == 1 && (this.programablecyclelists.value[0].cycle == "" || this.programablecyclelists.value[0].cycle == null) && (this.programablecyclelists.value[0].cycleName == "" || this.programablecyclelists.value[0].cycleName == null) && (this.programablecyclelists.value[0].cycleTime == "" || this.programablecyclelists.value[0].cycleTime == null)) {
        this.programablecyclelists.removeAt(0);
      }


    }

    else {
      this.machineForm.get('SpecificationId').clearValidators();
      this.machineForm.get('SpecificationId').updateValueAndValidity();
      this.machineForm.get('MaxAllowedWeight').clearValidators();
      this.machineForm.get('MaxAllowedWeight').updateValueAndValidity();

      this.machineForm.get('MachineTypeId').setValidators(null);
      //this.machineForm.get('SpecificationId').disable();
      this.machineForm.get('SpecificationId').setValue(null);
      this.ishideSterilization = false;
      this.ishideMaxWeight = false;
      this.clearValidations();

    }
    if (machineType == 3) {
      this.ishideMaxWeight = true;
      this.setValidation();
      this.machineForm.get('MaxAllowedWeight').setValidators(Validators.required);
      if (this.programablecyclelists != null && this.programablecyclelists.value != null && this.programablecyclelists.value.length == 1 && (this.programablecyclelists.value[0].cycle == "" || this.programablecyclelists.value[0].cycle == null) && (this.programablecyclelists.value[0].cycleName == "" || this.programablecyclelists.value[0].cycleName == null) && (this.programablecyclelists.value[0].cycleTime == "" || this.programablecyclelists.value[0].cycleTime == null)) {
        this.programablecyclelists.removeAt(0);
      }
    }
  }
  OnAssociationChange() {
    let value = this.machineForm.get('AssociationId').value;
    if (this.machineForm.get('AssociationId').valid && value != null && value != '') {
      let id = this.machineId == undefined ? '' : this.machineId;
      this.homeService.checkAssociationId(value, id).subscribe(resp => {
        if (resp.status == Status.Warning) {
          if (resp.data == true) {
            this.MachineError = resp.message;
          }

        }
      })
    }
  }
  GetMachineStatus(): any {
    this.machineService.GetMachineStatus().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.StatusList = resp.data
      }

      else {
        this.StatusList = [];
      }
    })
  }
  onFileChange() {
    //   var files = this.file.nativeElement.files;
    //   if (files && files[0]) {
    //     var reader = new FileReader();
    //     reader.onloadend = ()=>{
    //       this.imgurl = reader.result.toString();
    //     }
    //    reader.readAsDataURL(files[0]);
    // }
    var files = this.file.nativeElement.files;
    if (files && files[0]) {
      var type = files[0].type;
      if (type != null) {
        var reader = new FileReader();
        reader.onloadend = () => {
          this.imgurl = reader.result.toString();
        }
        reader.readAsDataURL(files[0]);
      }
      else {
        this.file.nativeElement.files = null;
        this.imgurl = this.oldurl;
      }
    }
  }

  Duplicatevaluecheck() {
    let subItems = (<FormArray>this.machineForm.get('cyclelist')).controls.map(c => {

      return c.get('cycle').value != null ? c.get('cycle').value.toLowerCase().trim() : c.get('cycle').value;

    });

    const results = [];

    subItems.forEach(element => {
      if (element !== '') {
        results.push(element);
      }
    });
    subItems = results;

    let isDuplicatesubcat = subItems.some(function (item, idx) {
      return subItems.indexOf(item) != idx
    });
    console.log(subItems)
    if (isDuplicatesubcat) {
      this.duplicateerrormessage = "Same cycle number is not allowed";
      return true;
    }
    else {
      this.duplicateerrormessage = "";
    }

  }
  onKeypressEvent() {

    this.duplicateerrormessage = "";
  }

  Save() {
    debugger
    this.isDirty = false;
    this.issubmitted = true;
    if (this.Duplicatevaluecheck())
      return

    if (this.machineForm.valid && (this.machineerrormessage == null || this.machineerrormessage == '')) {
      console.log(this.machineForm.value)
      let formdata = new FormData();

      if (this.Files.length > 0) {
        for (var i = 0; i < this.Files.length; i++) {
          formdata.append("file", this.Files[i], this.Files[i].name)
        }
      }
      formdata.append("ImageName", this.imageName);
      console.log(this.imageName);
      let value = this.machineForm.value;
      value.PurchaseByManualUser = value.PurchasedBy;
      let userId = this.UserList.find(x => x.name == value.PurchaseByManualUser);
      if (!userId) {
        this.selectedUser = 0;
      }
      formdata.append("IFUfile", this.machineForm.controls['IFUfile'].value);
      if (value.Cost != 0.00 && value.MaxAllowedWeight > 0.00 && value.PPMReminderInterval > 0) {
        this.loader.show();

        value.PurchasedBy = this.selectedUser;

        value.PurchasedOn = value.PurchasedOn != null && value.PurchasedOn != "" ? this.datepipe.transform(value.PurchasedOn, this.homeService.SystemDateFormats.serverDateFormat) : null;
        if (this.machineId != null && this.machineId != '') {
          value.Id = this.machineId;
          value.SpecificationId = (!value.SpecificationId) ? 0 : value.SpecificationId;
          for (var key in value) {

            if (value[key] == null) {
              continue;
            }
            formdata.append(key, value[key]);
          }
          debugger
          if (value.cyclelist.length > 0) {
            formdata.append('CycleListjSON', JSON.stringify(value.cyclelist))
          }

          this.machineService.UpdateMachine(formdata).subscribe(resp => {
            this.loader.hide();
            if (resp.status == Status.Success) {

              this.alertService.ShowSuccessAlert(resp.message);
              this.router.navigateByUrl("/private/machines");
            }
            else {
              this.alertService.ShowErrorAlert(resp.message);
            }

          })
        }
        else {
          // let files = this.file.nativeElement.files;
          value.NextPPMDate = this.datepipe.transform(value.NextPPMDate, this.homeService.SystemDateFormats.serverDateFormat);
          for (var key in value) {
            if (value[key] == null) {
              continue;
            }
            formdata.append(key, value[key]);
          }
          if (value.cyclelist.length > 0) {
            formdata.append('CycleListjSON', JSON.stringify(value.cyclelist))
          }
          formdata.append("IFUfile", this.machineForm.controls['IFUfile'].value);
          this.machineService.Addmachine(formdata).subscribe(resp => {
            this.loader.hide();
            if (resp.status == Status.Success) {

              this.alertService.ShowSuccessAlert(resp.message);
              this.router.navigateByUrl("/private/machines");
            }
            else {
              this.alertService.ShowErrorAlert(resp.message);
            }
          })
        }
      }
      else {

        // this else added when some fields allow with null MaxAllowedWeight
        this.loader.show();
        value.PurchasedBy = this.selectedUser;
        value.PurchasedOn = value.PurchasedOn != null && value.PurchasedOn != "" ? this.datepipe.transform(value.PurchasedOn, this.homeService.SystemDateFormats.serverDateFormat) : null;
        if (this.machineId != null && this.machineId != '') {
          value.Id = this.machineId;
          value.SpecificationId = (!value.SpecificationId) ? 0 : value.SpecificationId;
          for (var key in value) {
            if (value[key] == null) {
              continue;
            }
            formdata.append(key, value[key]);
          }

          if (value.cyclelist.length > 0) {
            formdata.append('CycleListjSON', JSON.stringify(value.cyclelist))
          }
          this.machineService.UpdateMachine(formdata).subscribe(resp => {
            this.loader.hide();
            if (resp.status == Status.Success) {

              this.alertService.ShowSuccessAlert(resp.message);
              this.router.navigateByUrl("/private/machines");
            }
            else {
              this.alertService.ShowErrorAlert(resp.message);
            }

          })
        }
        else {
          // let files = this.file.nativeElement.files;
          value.NextPPMDate = this.datepipe.transform(value.NextPPMDate, this.homeService.SystemDateFormats.serverDateFormat);
          for (var key in value) {
            if (value[key] == null) {
              continue;
            }
            formdata.append(key, value[key]);
          }
          if (value.cyclelist.length > 0) {
            formdata.append('CycleListjSON', JSON.stringify(value.cyclelist))
          }
          this.machineService.Addmachine(formdata).subscribe(resp => {
            this.loader.hide();
            if (resp.status == Status.Success) {

              this.alertService.ShowSuccessAlert(resp.message);
              this.router.navigateByUrl("/private/machines");
            }
            else {
              this.alertService.ShowErrorAlert(resp.message);
            }
          })
        }

      }
    }
    else {
      // Object.values(this.machineForm.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
      let obj = this.machineForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }
  onSelect(event: TypeaheadMatch) {
    debugger
    this.selectedUser = event.item.id;
    this.purchasedByManualUser = event.item.name;
    console.log(this.purchasedByManualUser);
    console.log(event.item.name);
  }
  OnPurchasedByChange(event) {
    let value = this.machineForm.get('PurchasedOn').value;
    // if (!this.UserList.includes(event)) {
    //   this.machineForm.get('PurchasedBy').setValue(null);
    // }
  }
  updateFormValidity(): any {
    if (this.machineId != null && this.machineId != '') {
      // this.machineForm.get('LastPPMDate').setValidators(null);
      this.machineForm.get('NextPPMDate').setValidators(null);
      // this.machineForm.get('PPMNotes').setValidators(null);
      this.machineForm.updateValueAndValidity();
    }
  }
  openModalWithComponent() {
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.subscriptions.push(
      this.modalService.onHide.subscribe(() => {
        this.GetMachineMaintenanceData();
      })
    );
    const initialState = {

      machineId: this.machineId,
      NextPPMDate: this.GetNextPPMDate(),
      LastPPMDate: this.GetLastPPMDate(),
      class: 'edit_damaged_modal'
    };
    this.bsModalRef = this.modalService.show(MachineMaintenanceEntryModalComponent, { initialState });
  }
  openModalWithEditComponent(id) {

    console.log(id);
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.subscriptions.push(
      this.modalService.onHide.subscribe(() => {
        this.GetMachineMaintenanceData();

      })
    );
    const initialState = {
      id,
      machineId: this.machineId,
      NextPPMDate: this.GetNextPPMDate(),
      LastPPMDate: this.GetLastPPMDate(),
      class: 'edit_damaged_modal'
    };
    this.bsModalRef = this.modalService.show(MachineMaintenanceEditModalComponent, { initialState });
  }
  GetNextPPMDate(): any {
    debugger;
    let maintenanceListfirstschedule = this.maintenanceList.filter(x => x.isFirstSchedule == true);
    let maintenanceList = this.maintenanceList.filter(x => x.isFirstSchedule == false);
    if (maintenanceListfirstschedule.length == 1 && maintenanceList.length == 0) {
      let ppmconductdate = maintenanceListfirstschedule[0].ppmConductedDate;
      if (ppmconductdate == null) {
        return new Date(maintenanceListfirstschedule[0].lastPpmdate);
      }
      else {
        return new Date(maintenanceListfirstschedule[0].ppmConductedDate);
      }
      return new Date(maintenanceListfirstschedule[0].ppmConductedDate);
    }

    if (maintenanceList.length == 0) {

      return new Date(new Date());
    }
    if (maintenanceListfirstschedule.length == 0 && maintenanceList.length == 1 && maintenanceList[0].ppmConductedDate == null) {
      return new Date(maintenanceList[0].lastPpmdate);
    }

    return new Date(maintenanceList[maintenanceList.length - 1].ppmConductedDate);
  }
  GetLastPPMDate(): any {
    debugger;
    let maintenanceList = this.maintenanceList.filter(x => x.isFirstSchedule == false);
    if (maintenanceList.length == 0) {
      return null;
    }
    return new Date(maintenanceList[0].ppmconducteddate);
  }
  Cancel() {

    //this.machineForm.reset();
    this.router.navigateByUrl('private/machines')
  }
  DeleteConfirm() {
    $('#deleteconfirm').modal('show');
  }
  delete() {
    this.loader.show();
    this.machineService.deleteMachine(this.machineId).subscribe(resp => {
      if (resp.status == Status.Success) {
        $('#deleteconfirm').modal('hide');
        this.router.navigateByUrl("/private/machines");
        this.alertService.ShowSuccessAlert(resp.message);
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
      this.loader.hide();
    })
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
  getMachineTypes(): any {
    this.machineService.getMachineTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.machineTypes = resp.data;
      }
      else {
        this.machineTypes = []
      }
    })
  }

  OnStatusChange() {
    if (this.machineId != "" && this.machineId != null) {
      let status = this.machineForm.get('StatusId').value;
      if (status != this.CurrentStatus && status != "null") {
        this.showReason = true;
        this.machineForm.get('Reason').setValidators(Validators.required);
        this.machineForm.get('Reason').updateValueAndValidity();
      }
      else {
        this.showReason = false;
        this.machineForm.get('Reason').setValidators(null);
        this.machineForm.get('Reason').setValue(null);
        this.machineForm.get('Reason').updateValueAndValidity();

      }
    }

  }
  onValueChange() {
    debugger;
    if (this.machineForm.get('PurchasedOn').valid && this.machineForm.get('PurchasedOn').value != null && this.machineForm.get('PurchasedOn').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide
      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          let dateValue: Date = this.machineForm.get('PurchasedOn').value;

          var hrs = this.homeService.CurrentTime.hrs;
          var min = this.homeService.CurrentTime.min;

          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.machineForm.get('PurchasedOn').setValue(dateValue);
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

  canDeactivate(): Observable<boolean> | boolean {
    if (this.machineForm.dirty && this.isDirty) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }
  EditMode() {
    this.cansubmit = true;
    this.machineForm.enable();
    this.machineForm.get('SpecificationId').enable();
    this.isHideCycleSection = false;
    this.btnHide = true;
    //(this.machineForm.controls.cyclelist as FormArray).removeAt(0)
  }

  get programablecyclelists() {
    // console.log((this.machineForm.controls.cyclelist as FormArray),"dfdfdf")
    return this.machineForm.get('cyclelist') as FormArray;
  }
  addProgrambleCycle() {

    this.issubmitted = false;

    this.programablecyclelists.push(
      this.formBuilder.group({
        cycleId: [],
        cycle: ['', Validators.required],
        cycleName: ['', Validators.required],
        cycleTime: ['', Validators.required]
      })
    );
  }

  deleteprogramablecycle(index: number) {

    this.programablecyclelists.removeAt(index);
  }

  clearValidations(): void {

    (<FormArray>this.machineForm.get('cyclelist')).controls.forEach(c => {
      console.log(c, "test");
      c.get('cycle').clearValidators()
      c.get('cycleName').clearValidators()
      c.get('cycleTime').clearValidators()
      c.get('cycle').updateValueAndValidity()
      c.get('cycleName').updateValueAndValidity()
      c.get('cycleTime').updateValueAndValidity()
    });

  }

  setValidation(): void {
    (<FormArray>this.machineForm.get('cyclelist')).controls.forEach(c => {
      console.log(c, "test");

      c.get('cycle').setValidators(Validators.required)
      c.get('cycleName').setValidators(Validators.required)
      c.get('cycleTime').setValidators(Validators.required)
      c.get('cycle').updateValueAndValidity()
      c.get('cycleName').updateValueAndValidity()
      c.get('cycleTime').updateValueAndValidity()
    });
  }
  upload(event: any) {
    if (event.target.files[0].size > 20971520) {
      this.ifufilemachine.nativeElement.value = ''
      this.fileErrorMessage = "* File Size is too large, please upload file of size up to 20 MB"
      return
    }
    this.fileErrorMessage = ""
    if (event.target.files.length > 0) {
      this.machineForm.patchValue({
        IFUfile: event.target.files[0],
      })
    }
  }
  changeIFU(value: any) {
    debugger
    this.machineForm.get('OneSourceIFUURL').setValue('');
    this.machineForm.get('IFUType').setValue(value);
    this.fileErrorMessage = ""

  }
  onMachineChange() {
    let machine = this.machineForm.get('Name');
    // if(event.target.value == null)
    // {
    //   this.categoryerrormessage= null;
    // }
    if (machine.valid) {
      this.machineService.CheckMachine(machine.value).subscribe(resp => {
        if (resp.status == Status.Success) {
          if (resp.message != null)
            this.machineerrormessage = resp.message;
          // this.categoryForm.get('Categoryname').reset();
        }
        else {
          this.machineerrormessage = null;
        }
      })
    }
  }
  downloadifuurl(url) {
    window.open(url, "_blank")
  }
  downloadFileDoc(file) {

    window.open(this.endpointurl + "/home/getdownloadfile?fileName=" + file, "_blank");
    //window.open(this.endpointurl.replace("api","") + "/AppData/Images/MachineInventory/"+file, "_blank");

  }
}
