
import { BsModalRef, BsModalService, BsDatepickerConfig, TypeaheadMatch } from 'ngx-bootstrap';
import { Subscription, combineLatest } from 'rxjs';
import { EditRepairModalComponent } from '../edit-repair-modal/edit-repair-modal.component';
import { DiscardModalComponent } from '../discard-modal/discard-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { DamagedService } from '../../../../Services/damaged.service';
import { Status } from '../../../../Models/response-model';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { UserService } from '../../../../Services/user.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HomeService } from '../../../../Services/home.service';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { ImageType } from '../../../../Models/ImageType';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-edit-damaged',
  templateUrl: './edit-damaged.component.html',
  styleUrls: ['./edit-damaged.component.css']
})
export class EditDamagedComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  @ViewChild('datePicker') datePicker: ElementRef;

  public endpointurl = environment.apiEndpoint;
  bsModalRefDiscard: BsModalRef;
  bsModalRefEditRepair: BsModalRef;
  discardSubscriptions: Subscription[] = [];
  editRepairSubscriptions: Subscription[] = [];
  damagedId: number;
  damagedEditData: any;
  bsdatepickerConfig: Partial<BsDatepickerConfig>;
  maximumDate: Date = new Date();
  damagedInstrumentForm: FormGroup;
  userList: any[] = [];
  selectedUser: any;
  loginUser: any;
  receiveMinDate: Date
  imgurl: string = 'assets/images/damage_image1.jpg';
  oldurl: string;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  ImageName: any;
  itemType: any;
  imagetype: any;
  UserPermision: any;
  UserPermisionButton: any;
  fileName: string;
  constructor(private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef,
    private activeRoute: ActivatedRoute,
    private damagedService: DamagedService,
    private fb: FormBuilder,
    private userService: UserService,
    private alertservice: CommonAlertService,
    private router: Router,
    private datepipe: DatePipe,
    private loader: NgxSpinnerService, private homeService: HomeService,
    private utilities: UtilitiesService,
    private fn: SingltonserviceService, public domSanitizer: DomSanitizer

  ) {
    // this.UserPermision=fn.GetObjectByName('Damaged');
    this.UserPermisionButton = fn.GetObjectByMenuName('Damaged');
  }

  ngOnInit() {
    debugger
    let user = this.userService.GetUserData();
    if (user) {
      this.loginUser = user.userrecord;
    }

    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    this.activeRoute.queryParams.subscribe(params => {
      this.damagedId = params["damagedId"];
      console.log(this.damagedId)
      if (this.damagedId) {
        this.getDamagedEditData(this.damagedId);
      }

    })

    this.getUserList();
    this.createMissingForm();

    if (this.loginUser) {
      let logedInUserName = this.loginUser.FirstName + " " + this.loginUser.LastName
      this.damagedInstrumentForm.get('receivedBy').setValue(logedInUserName);
    }
  }
  loadInstrumentImage(): any {
    debugger;
    if (this.itemType != null) {
      if (this.itemType == 1) {
        this.imagetype = ImageType.Set;
      }
      else {
        this.imagetype = ImageType.Instruments;
      }
      this.homeService.GetImageUrl(this.imagetype, this.ImageName).subscribe(resp => {
        if (resp.status == Status.Success) {
          debugger
          this.imgurl = resp.data;
        }
      })
    }
    else {
      this.imgurl = "assets/images/upload-files.png";
    }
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
        this.fileName = files[0].name;
        console.log(this.fileName);
        console.log(files);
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
  removeSelectedFile() {
    console.log(this.file.nativeElement.value);
    this.file.nativeElement.value = null;
    console.log(this.file.nativeElement.files);
    this.fileName = null;
    this.imgurl = this.oldurl;
  }
  getDamagedEditData(id: number) {
    this.damagedService.getDamagedById(id).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.damagedEditData = resp.data;
        this.receiveMinDate = new Date(this.damagedEditData.sentOn)
        console.log(this.damagedEditData);
        this.itemType = resp.data.itemType;
        this.imgurl = resp.data.imageUrl;
        console.log(this.imgurl);
        this.ImageName = resp.data.imageUrl;

        this.loadInstrumentImage();
        if (this.UserPermisionButton != null && this.UserPermisionButton.isEdit == false) {
          this.damagedInstrumentForm.disable();
        }

      }
    })
  }


  editRepairModal(data) {
    const _combine = combineLatest(
      this.modalService.onHide

    ).subscribe(() => this.changeDetection.markForCheck());

    this.editRepairSubscriptions.push(
      this.modalService.onHide.subscribe(() => {
      })
    );
    const initialState = {
      id: this.damagedEditData.id,
      damagedDate: this.damagedEditData.damagedOn
    };
    this.bsModalRefEditRepair = this.modalService.show(EditRepairModalComponent, { initialState, class: 'edit_damaged_modal' });
  }

  discardModal() {
    const _combine = combineLatest(
      this.modalService.onHide

    ).subscribe(() => this.changeDetection.markForCheck());

    this.discardSubscriptions.push(
      this.modalService.onHide.subscribe(() => {
      })
    );
    const initialState = {
      id: this.damagedEditData.id,
      damagedDate: this.damagedEditData.damagedOn
    };
    this.bsModalRefDiscard = this.modalService.show(DiscardModalComponent, { initialState, class: 'edit_damaged_modal' });
  }


  createMissingForm() {
    this.damagedInstrumentForm = this.fb.group({
      id: [''],
      receivedBy: ['', Validators.required],
      receivedOn: ['', Validators.required],
      receiveType: ['', Validators.required],
      comment: ['', Validators.required],
      createdBy: [''],
      cost: ['']
    })
  }

  selectValidation(event) {
    if (!this.selectedUser) {
      this.damagedInstrumentForm.get('receivedBy').setValue(null);
    }
  }

  getUserList() {
    this.userService.getActiveUsers().subscribe(res => {
      if (res.status == Status.Success) {
        this.userList = res.data;
      }
      else {
        this.userList = [];
      }
    });
  }

  onSelect(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
  }
  downloadFile(file) {
    window.open(this.endpointurl + "/home/getDocument?filename=" + file + "&type=" + 5, "_blank");
  }
  save() {
    if (this.damagedInstrumentForm.valid) {
      this.loader.show();
      let files = this.file.nativeElement.files;

      this.damagedInstrumentForm.value.receivedOn = this.damagedInstrumentForm.value.receivedOn != null && this.damagedInstrumentForm.value.receivedOn != "" ? this.datepipe.transform(this.damagedInstrumentForm.value.receivedOn, this.homeService.SystemDateFormats.serverDateFormat) : null;
      // this.damagedInstrumentForm.value.receivedBy = this.selectedUser;
      this.damagedInstrumentForm.value.receivedBy = this.loginUser.Id;
      this.damagedInstrumentForm.value.id = this.damagedEditData.id;
      this.damagedInstrumentForm.value.createdBy = this.loginUser.Id;
      let value = this.damagedInstrumentForm.value;
      console.log(this.damagedInstrumentForm.value);
      let formdata = new FormData();

      if (files.length > 0) {
        for (var i = 0; i < files.length; i++) {
          formdata.append("file", files[i], files[i].name)
        }
      }
      for (var key in value) {
        if (value[key] == null) {
          continue;
        }
        formdata.append(key, value[key]);
      }
      this.damagedService.addDamagedReceive(formdata).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.alertservice.ShowSuccessAlert(resp.message);
          this.damagedInstrumentForm.reset();
          this.router.navigateByUrl("/private/damagedRepairList")
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
        }
      });
      console.log(formdata);
    }
    else {

      let obj = this.damagedInstrumentForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }


  onValueChange() {


    if (this.damagedInstrumentForm.get('receivedOn').valid && this.damagedInstrumentForm.get('receivedOn').value != null && this.damagedInstrumentForm.get('receivedOn').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide

      ).subscribe(() => this.changeDetection.markForCheck());

      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          let dateValue: Date = this.damagedInstrumentForm.get('receivedOn').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min = this.homeService.CurrentTime.min;

          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.damagedInstrumentForm.get('receivedOn').setValue(dateValue);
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


}
