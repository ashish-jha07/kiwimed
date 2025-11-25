import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { SystemConfigService } from '../../../../Services/system-config.service';
import { Status } from '../../../../Models/response-model';
import { SystemConfig } from '../../../../Models/systemConfigModel';
import { FormGroup, FormBuilder, Validators, NgForm } from '@angular/forms';
import { ControlPoint } from '../../../../Models/controlPointModel';
import { UserService } from '../../../../Services/user.service';
import { element } from 'protractor';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { HomeService } from '../../../../Services/home.service';
import { ImageType } from '../../../../Models/ImageType';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';

@Component({
  selector: 'app-control-point',
  templateUrl: './control-point.component.html',
  styleUrls: ['./control-point.component.css']
})
export class ControlPointComponent implements OnInit {
  @ViewChild('heroForm') heroForm: NgForm;
  @ViewChild('file') file: ElementRef;
  systemConfigList: SystemConfig;
  updatedData: SystemConfig;
  controlPointStep = [];
  controlPointList: ControlPoint[] = [];
  systemConfigForm: FormGroup;
  controlProcessId: any[] = [];
  loginUser: any;
  hideDetails: boolean;
  imgurl: string;
  isDependsMessage: string;
  isRequiredMsg: string;
  isRequired: boolean;
  isDepends: boolean;
  isSelect: boolean;
  imagename: any;
  UserPermision: any;

  constructor(private systemConfigService: SystemConfigService,
    private fb: FormBuilder,
    private userService: UserService,
    private alertService: CommonAlertService,
    private homeService: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService
  ) {
    this.UserPermision=fn.GetObjectByName('Control_Point');

  }
  ngOnInit() {
    this.updatedData = new SystemConfig();
    let user = this.userService.GetUserData();
    if (user) {
      this.loginUser = user.userrecord;
    }

    if (this.loginUser.RoleId === 2) {
      this.hideDetails = true;
    }
    this.initForm();
    this.getControlPointData();
  }
  initForm() {
    this.systemConfigForm = this.fb.group({
      hospitalName: ['', [Validators.required]],
      initialLotNo: ['', [Validators.required]],
      lotIncrementType: ['', [Validators.required]]
    })
  }
  getSystemConfig() {
    this.systemConfigList = new SystemConfig();
    this.systemConfigService.getSystemConfig().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.systemConfigList = resp.data;
        this.imagename=resp.data.hospitalLogo;
        this.LoadImage(resp.data.hospitalLogo);

        this.systemConfigForm.get('lotIncrementType').setValue(this.systemConfigList.lotIncrementType.toString());

        let controlPointProcess = resp.data.controlPointProcess.split(',');
        let controlFilterId = controlPointProcess.filter(i => i !== "1" && i !== "5");
        this.setProcess(controlFilterId);
      }
      else {
        this.systemConfigList = null;
      }
    })
  }
  setProcess(controlPointProcess) {
    if (controlPointProcess && controlPointProcess.length > 0) {
      controlPointProcess.forEach((element, index) => {
        if (element !== "1" && element !== "5") {
          let filter = this.filterControlPoint(this.controlPointList)
          let items = {
            controlId: element,
            data: filter
          }
          this.controlPointStep.push(items);
        }
      });
    } else {
      let items = {
        controlId: null,
        data: this.filterControlPoint(this.controlPointList),
      }
      this.controlPointStep.push(items);
    }
  }
  getControlPointData() {
    this.loader.show();

    this.systemConfigService.getControlPoint().subscribe(resp => {
      this.loader.hide();

      if (resp.status == Status.Success) {
        this.controlPointList = resp.data;
        console.log(resp.data)
        this.getSystemConfig();
      }
      else {
        this.controlPointList = null;
      }
    })
  }
  onSelect(onSelectRow, data, controlName): void {
    onSelectRow.flag = false;
    this.isSelect = false;
    this.isDepends = true;
    onSelectRow.msg = '';
    onSelectRow.temp = false;
    this.controlPointStep.forEach(item => {
      item.temp = true;
      if (item.controlId == onSelectRow.controlId && onSelectRow.temp !== item.temp) {
        item.temp = true;
        item.controlId = null;
        item.data = this.filterControlPoint(onSelectRow.data)
      } else {
        item.temp = false;
      }
    });
    this.isDependsMessage = null;
    this.isRequiredMsg = null;
    let depend = onSelectRow.data.some((el) => {
      return el.dependsOn;
    });
    //console.log(this.heroForm.form)
    //console.log(onSelectRow)

    if (onSelectRow.controlId === 'null') {
      //console.log('casll')
      this.heroForm.form.controls[controlName].setErrors({ isSelect: true });
    }
    if (depend) {
      this.checkValidateFormDependent(controlName, onSelectRow);
    }
  }
  checkValidateForm(): boolean {
    let filter = this.filterControlPoint(this.controlPointList);
    let isRequiredData = filter.filter(i => i.isRequired);
    var requiredFlag = false;
    this.controlPointStep.forEach(e => {
      isRequiredData.forEach(element => {
        if (parseInt(e.controlId) === element.id) {
          requiredFlag = true;
          return true;
        }
      });
    })
    return requiredFlag;
  }
  checkValidateFormDependent(controlName, row) {
    let filter = this.filterControlPoint(this.controlPointList);
    let filterFlag = filter.find(i => i.dependsOn === parseInt(this.heroForm.form.controls[controlName].value));
    let filterFlagData = filter.find(i => i.dependsOn === parseInt(this.heroForm.form.controls[controlName].value));
    if (filterFlagData === undefined) {
      filterFlagData = filter.find(i => i.dependsOn);
      row.msg = filterFlagData.name;
    }
    if (filterFlag) {
      var temp = [];
      for (const field in this.heroForm.form.controls) {
        const control = this.heroForm.form.get(field);
        control.setErrors(null)
        temp.push(control.value);
      }
      var found = temp.some((el) => {
        return parseInt(el) === filterFlag.id;
      });

      if (found === false) {
        filterFlagData = filter.find(i => i.dependsOn === parseInt(this.heroForm.form.controls[controlName].value));
        if (filterFlagData) {
          row.msg = filterFlagData.name;
        }
        this.heroForm.form.controls[controlName].setErrors({ isDepends: true });
      }

      if (found === true) {
        this.heroForm.form.controls[controlName].setErrors(null);
      }
    }
  }
  dependsOn() {
    let filter = this.filterControlPoint(this.controlPointList);
    let filterDependsData = filter.filter(i => i.dependsOn)
    var dependFlag = false;
    let count = 0;
    this.controlPointStep.forEach(elem => {
      let finalFilterData = filterDependsData.filter(element => parseInt(elem.controlId) === element.dependsOn)
      if (finalFilterData.length > 0) {
        count += 1;
      }
    })
    if (count === 1) {
      dependFlag = false;
    } else {
      dependFlag = true;
    }
    return dependFlag;
  }
  addRow(items) {
    let filterData = this.filterControlPoint(items.data);
    let item = {
      controlId: null,
      data: filterData,
    }
    this.controlPointStep.push(item);
  }
  removeRow(index, data) {
    this.isDependsMessage = 'Please Select dependent field  ';
    if (data.controlId) {
      this.controlPointStep.splice(index, 1);
      let arr = []
      this.controlPointStep.forEach(item => {
        arr.push(item.controlId)
      })
      this.controlPointStep = [];
      this.setProcess(arr)
    } else {
      this.controlPointStep.splice(index, 1);
    }
  }
  filterControlPoint(list) {
    return list.filter(item =>
      (item.id !== 1 && item.id !== 5)
    )
  }
  OnFileSelect() {
    var files = this.file.nativeElement.files;
    if (files && files[0]) {
      var type = files[0].type;
      if (type == 'image/x-png' || type == 'image/png' || type == 'image/gif' || type == 'image/jpeg' || type == 'image/jpg') {
        var reader = new FileReader();
        reader.onloadend = () => {
          this.imgurl = reader.result.toString();
        }
        reader.readAsDataURL(files[0]);
      }
      else {
        this.file.nativeElement.files = null;
        this.imgurl = null;
      }
    }
  }
  update(formData, controlData) {
    this.isRequired = this.checkValidateForm();
    this.isDepends = this.dependsOn();
    if (!this.isRequired) {
      this.isRequiredMsg = 'Please Select Required Field from Control Point Configurations';
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
    if (!this.isDepends) {
      this.isDependsMessage = 'Please Select Dependent field';
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
    controlData.forEach(element => {
      if (element.controlId === null) {
        this.isSelect = true;
        element.flag = true;
      }
    });
    if (this.isRequired && this.isDepends) {
      if (!this.isSelect) {
        this.sendToUpdate(formData, controlData);
      }
    }
   
    console.log(this.isSelect)
    console.log(controlData)
  }
  sendToUpdate(formData, controlData) {
    debugger;
    this.loader.show();
    console.log(controlData)

    controlData.forEach(element => {
      this.controlProcessId.push(element.controlId);
    });
    let formdata = new FormData();
    if (!this.hideDetails) {
      let files = this.file.nativeElement.files;
      if (files.length > 0) {
        for (var i = 0; i < files.length; i++) {
          formdata.append("files", files[i], files[i].name)
        }
      }
      else {
        formdata.append("files", null, null);
      }
    }
    this.controlProcessId.unshift('1');
    this.controlProcessId.push('5');
    var comaSeparatedId = this.controlProcessId.toString();
    this.updatedData.controlPointProcess = comaSeparatedId;
    this.updatedData.hospitalName = formData.value.hospitalName;
    this.updatedData.initialLotNo = formData.value.initialLotNo;
    this.updatedData.lotIncrementType = formData.value.lotIncrementType;
    this.updatedData.highTempBarcodePrinter = this.systemConfigList.highTempBarcodePrinter;
    this.updatedData.highTempLabelPrinter = this.systemConfigList.highTempLabelPrinter;
    this.updatedData.lowTempBarcodePrinter = this.systemConfigList.lowTempBarcodePrinter;
    this.updatedData.lowTempLabelPrinter = this.systemConfigList.lowTempLabelPrinter;
    this.updatedData.a4Printer = this.systemConfigList.a4Printer;
    this.updatedData.hospitalId = this.systemConfigList.hospitalId;
    this.updatedData.createdBy = this.loginUser.Id;
    this.updatedData.hospitalLogo = this.imagename;
    for (var key in this.updatedData) {
      formdata.append(key, this.updatedData[key]);
    }
    this.systemConfigService.UpdateSystemConfig(formdata).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.controlProcessId = [];
        this.alertService.ShowSuccessAlert(resp.message);
      } else {
        this.controlProcessId = [];
        this.alertService.ShowErrorAlert(resp.message);
      }
    })
  }
  LoadImage(filename): any {
    this.homeService.GetImageUrl(ImageType.Logo, filename).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgurl = resp.data;
      }
      else {
        this.imgurl = '';
      }
    })
  }
}
