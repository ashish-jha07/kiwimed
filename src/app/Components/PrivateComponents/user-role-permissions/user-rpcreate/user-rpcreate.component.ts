import { Component, OnInit,ViewChild,ElementRef } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { CreateUserRolePermissionModel } from '../../../../Models/user-role-permissionModel';
import { UserRolePermissionService } from '../../../../Services/userRolePermission.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { UserService } from '../../../../Services/user.service';

@Component({
  selector: 'app-user-rpcreate',
  templateUrl: './user-rpcreate.component.html',
  styleUrls: ['./user-rpcreate.component.css']
})
export class UserRPCreateComponent implements OnInit {
  @ViewChild('input1') inputEl : ElementRef;
  userRPForm             : FormGroup;
  tableHeaders           = ['Create', 'Edit', 'View', 'Discard/Delete', 'Export', 'Import'];
  menuList               = []
  UserRolePermissionForm : CreateUserRolePermissionModel;
  viewModeActive         = false;
  editModeActive         = false;
  isAddMode              : boolean= true;
  isViewMode             : boolean =false;
  roleId                 : any;
  dataUserRolepermission : any;
  roleerrormessage       : string = "";
  userid                 : any;
  isSubmited             : boolean;
  constructor(private userRolePermissionService: UserRolePermissionService,
              private loader: NgxSpinnerService,
              private router: Router,
              private activatedRoute: ActivatedRoute,
              private alertService: CommonAlertService,
              private userservice: UserService
              ) { }


  ngOnInit() {
    this.createRolePermissionForm()
    this.activatedRoute.paramMap.subscribe(params => {
      this.roleId = params.get('id');
        this.GetRoleByID()
    });
    let userdata = this.userservice.GetUserData();
    
    this.userid=userdata.userrecord.Id;
  }


  createRolePermissionForm(){
    this.userRPForm = new FormGroup({
      'id'               : new FormControl(0),
      'name'             : new FormControl(null, Validators.required),
      'description'      : new FormControl(null),
      'createdBy'        : new FormControl(0),
      'isDeleted'        : new FormControl(false),
      'moduleAccess'     : new FormGroup({
      'isCSSD'           : new FormControl(true),
      'isOT'             : new FormControl(null),
      'isOPD'            : new FormControl(null),
      'isDecontamination': new FormControl(null),
      'isPackingAssembly': new FormControl(null)
      }),
      'roleAssignPermissions': new FormArray([])
    });
  }

  createFormArrayObject() {
    for (let i = 0; i < this.menuList.length; i++) {
      (<FormArray>this.userRPForm.get('roleAssignPermissions')).push(new FormGroup({
        'mappingId'       : new FormControl(0),
        'roleId'          : new FormControl(0),
        'menuId'          : new FormControl(0),
        'menuName'        : new FormControl(this.menuList[i]),
        'isCreate'        : new FormControl(null),
        'isEdit'          : new FormControl(null),
        'isView'          : new FormControl(null),
        'isDiscard'       : new FormControl(null),
        'isExport'        : new FormControl(null),
        'isImport'        : new FormControl(null)
      }));
    }
  }


  get controls() {
    return (<FormArray>this.userRPForm.get('roleAssignPermissions')).controls;
  }


  onViewMode() {
    // the binding is remaining with all the form and table data
    if (this.router.url === '/private/user-roles-persmission-create/viewmode') {
      this.viewModeActive = true;
      // this.patchForm();
      this.userRPForm.disable();
    }
  }

  onEditMode() {
    if (this.router.url === '/private/user-roles-persmission-create/edit') {
      this.editModeActive = true;
    }
  }




  onSubmit() {
    if (this.userRPForm.value.moduleAccess.isCSSD!=null && this.userRPForm.value.moduleAccess.isCSSD === true && this.userRPForm.valid) {
      if (this.userRPForm.value.moduleAccess.isDecontamination!=null && this.userRPForm.value.moduleAccess.isPackingAssembly!=null && this.userRPForm.value.moduleAccess.isDecontamination === false && this.userRPForm.value.moduleAccess.isPackingAssembly == false) {
        this.isSubmited=true;
        this.inputEl.nativeElement.focus()
        return;
      }
      
    }
    if (this.userRPForm.valid && this.roleerrormessage == "") {
      if (this.userRPForm.value.moduleAccess.isCSSD === false) {
        this.userRPForm.value.moduleAccess.isDecontamination = false;
        this.userRPForm.value.moduleAccess.isPackingAssembly = false;
      }
      this.UserRolePermissionForm = this.userRPForm.value
      this.loader.show()
      this.UserRolePermissionForm.createdBy=this.userid;
      this.userRolePermissionService.createUpdateRole(this.UserRolePermissionForm).subscribe({
        next: (response: any) => {
          console.log(response)
           this.loader.hide()
        if (response.status == Status.Success) {
        this.alertService.ShowSuccessAlert(response.message);
        this.router.navigateByUrl("/private/user-roles-persmission-listing");
        }
        else {
         this.alertService.ShowErrorAlert(response.message);
        }

        }  ,error: (x) => {
          this.loader.hide()
          console.log(x)
    }  ,
        complete: () => {
        this.loader.hide()
    }
      });
    } else {
      let obj = this.userRPForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }



  }

  gotTolist(){
    this.router.navigate(['/private/user-roles-persmission-listing'])
  }



  GetRoleByID() {
    this.loader.show();
    this.roleId = this.roleId ? this.roleId : 0
    debugger
    this.userRolePermissionService.GetRoleById(this.roleId).subscribe({
      next: (response: any) => {
        if (response.status == Status.Success) {
        this.loader.hide()
        this.menuList =[]
        this.menuList = response.data.list.roleAssignPermissions.map((items: any) => {
           return  items.menuName
        })  
        debugger    
         this.createFormArrayObject()
         if(response.data.list.id !=0){        
          this.isAddMode = false  
         }
         this.dataUserRolepermission =response.data.list
         this.userRPForm.patchValue(response.data.list)     
         if(this.roleId){
          this.userRPForm.disable()
         }
      } else {

      }
      
  }  ,error: (x) => {
        this.loader.hide()
        console.log(x)
  }  ,
      complete: () => {
      this.loader.hide()
  }  
});
  }
  editRolepermission(){
    this.isViewMode = false
    this.isAddMode = true
    this.userRPForm.enable()
  }

  reset(){
    this.userRPForm.reset()
    this.userRPForm.patchValue(this.dataUserRolepermission)
    this.roleerrormessage=""
  }


  
  getByRoleName(value) {   
      this.userRolePermissionService.getRoleByName(value.trim()).subscribe(resp => {
        if (resp.status == Status.Success) {
          if(resp.message!=null)
          this.roleerrormessage = resp.message;
        }
        else {
          this.roleerrormessage = "";
        }
      })

  }

  permissionViewSelect(index:number,value?:any,controlvalue?:Boolean){
debugger
    if(value==false){
    this.controls[index].get('isView').setValue(true)
  }
  if(value=='isDiscard' && this.controls[index].get('isEdit').value != null && this.controls[index].get('isDiscard').value == false){
  this.controls[index].get('isEdit').setValue(true)
  this.controls[index].get('isView').setValue(true)
  } 
  // this is special case for where edit is null and discard is check
else if(value=='isDiscard' && this.controls[index].get('isEdit').value == null && this.controls[index].get('isDiscard').value == false){
  this.controls[index].get('isView').setValue(true);
}
  }

  edituncheck(index){
    debugger
    console.log(this.controls[index].get('isEdit').value,"isedit",this.controls[index].get('isDiscard').value,"isDiscard")
    if( this.controls[index].get('isEdit').value != null && this.controls[index].get('isEdit').value == true && this.controls[index].get('isDiscard').value==true){
    if(this.controls[index].get('isDiscard').value != null){
    this.controls[index].get('isDiscard').setValue(false)
    debugger
    }
  } else {
    debugger
     if(this.controls[index].get('isEdit').value != null && this.controls[index].get('isEdit').value == false){
      // this.controls[index].get('isEdit').setValue(true)
    }
  }
  }
  unCheckAllpermission(index:any){
    if(this.controls[index].get('isView').value != null && this.controls[index].get('isView').value == true){
      if(this.controls[index].get('isEdit').value != null)
      this.controls[index].get('isEdit').setValue(false)
      if(this.controls[index].get('isDiscard').value != null)
      this.controls[index].get('isDiscard').setValue(false)
      if(this.controls[index].get('isImport').value != null)
      this.controls[index].get('isImport').setValue(false)
      if(this.controls[index].get('isExport').value != null)
      this.controls[index].get('isExport').setValue(false)
      if(this.controls[index].get('isCreate').value != null)
      this.controls[index].get('isCreate').setValue(false)
      
    }
  }
  }

