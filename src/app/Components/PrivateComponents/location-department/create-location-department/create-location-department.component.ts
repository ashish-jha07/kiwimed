import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { FormArray, FormBuilder, FormGroup,Validators } from '@angular/forms';
import { LocationDepartmentService } from '../../../../Services/locationdepartment.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { OTComponent } from '../OT/OT.component';
import { OPDComponent } from '../OPD/OPD.component';
// import { Component, ElementRef, ViewChild, AfterViewInit} from '@angular/core';

@Component({
  selector: 'app-create-location-department',
  templateUrl: './create-location-department.component.html',
  styleUrls: ['./create-location-department.component.css']
})
export class CreateLocationDepartment implements OnInit {
  @ViewChild('input1') inputEl : ElementRef;
  @ViewChild('otcheckedloc') otcheckedloc : ElementRef;
  @ViewChild('opdcheckedloc') opdcheckedloc : ElementRef;
  @ViewChild(OTComponent ) otComponent: OTComponent ; 
  @ViewChild(OPDComponent ) opdComponent: OPDComponent ; 

  OTisChecked    : Boolean = false;
  OPDisChecked   : Boolean = false;
  CSSDisChecked  : boolean = false;
  isAdd          : boolean = true;
  otdatapass     : any;
  opddatapass    : any;
  // CSSD          : any;
  otData         : any;
  opdData        : any;
  isOTMapped     : Boolean;
  isOPDMapped    : Boolean;
  otMappingList  : FormGroup;
  opdMappingList : FormGroup;
  otStorageRooms : any;
  opdStorageRooms:any;
  cssd           : FormGroup;
  lastvalueotdata:any;
  lastvalueopddata:any;
  isSubmited     : boolean;
  errorMsg       : string;
  errorMsgOPD    : string;
  ngOnInit(): void {

  }

  

  constructor( private loader: NgxSpinnerService,   private formBuilder: FormBuilder, private locationdepartmentService : LocationDepartmentService, private alertservice: CommonAlertService, private router:Router){
    this.otMappingList = this.formBuilder.group({
      'otMappingList': new FormArray([]),
   })

   this.opdMappingList = this.formBuilder.group({
      'opdMappingList': new FormArray([]),
 })

  this.cssd = this.formBuilder.group({
    "decontaminationRoomId"  : [0],
    "packingAssemblyRoomId"  : [0],
    "storageRoomId"          : [0],
    "decontaminationRoom"    : [],
    "packingAssemblyRoom"    : [],
    "storageRoom"            : [],
    "isDecontaminationRoom"  : [false],
    "isPackingAssemblyRoom"  : [false]
  })   
  this.getLocationsData()   
  }


  createOtMapping(room): FormGroup {  
    return this.formBuilder.group({
      roomName    : room,
      storageName :[null,Validators.required]
    });
  }


  addOTMapping(): void {    
  }


  get OPDMap() {
    return this.opdMappingList.get('opdMappingList') as FormArray;
  }

  get OTMap() {
    return this.otMappingList.get('otMappingList') as FormArray;
  }


  save(){
    // console.log("Test",this.otMappingList.value)
  }

  OTmapping(){
    debugger
    this.isOTMapped=true;
    let data
    // this.opdData.otStorage =this.lastvalueopddata.opdStorageRooms
    // console.log((!this.opdData['otRooms'] && !this.opdData['otRooms']['opdRooms']))
    if(this.otData && !this.otData['otRooms']){
    if(this.lastvalueotdata && this.lastvalueotdata.otRooms){
      data  = this.lastvalueotdata.otRooms;
    }
  } else {
    data  = this.otData['otRooms']['otRooms'];
  }
    // let data = this.otData['otRooms']['otRooms'];
    // this.otData['otRooms'] =this.otData['otRooms']['otRooms'];
    if(this.otData && this.otData['otStorage'] && this.otData['otStorage']['otStorageRooms'])
    this.otStorageRooms = this.otData['otStorage']['otStorageRooms']
    this.clearFormArray(this.OTMap)
    // if(this.otStorageRooms.length ==1){
    //   // patchOtMapping
    //   data.forEach((element) => { this.OTMap.push(this.patchOtMapping(element)) 
    //   });
    // } else{
      data.forEach((element) => { this.OTMap.push(this.createOtMapping(element.roomName)) 
      });
    // }
    // this.clearFormArray(this.OTMap)
      
    // this.otData['otRooms'] =this.otData['otRooms']['otRooms'];
    if(this.otData && !this.otData['otRooms']){
      if(this.lastvalueotdata && this.lastvalueotdata.otRooms){
        this.otData['otRooms']  = this.lastvalueotdata.opdRooms;
      }
    } else {
      this.otData['otRooms']  = this.otData['otRooms']['otRooms'];
    }
  }



  dataOfOT(data){
    // if(data.otRooms != undefined)
    this.lastvalueotdata=this.otdatapass;
    this.otData = data;

    this.OTmapping()

    return

    debugger
    debugger
    if(this.OTMap.length == 0){
      this.otData = data;
        this.OTmapping()
        return
    }

    this.lastvalueotdata= this.otdatapass;
    if(data && data['otRooms'] && data['otRooms']['otRooms']){
    this.otData = data['otRooms'];
      if(this.otData && !this.otData.otStorageRooms){
        if(this.lastvalueotdata && this.lastvalueotdata.otStorageRooms)
        this.otData.otStorageRooms =this.lastvalueotdata.otStorageRooms
      }
  }

  // if(this.isAdd){
  //   // alert()
  //   this.OTMap.controls.map((element,index) => {   
  //     element.get('roomName').setValue(data['otRooms']['otRooms'][index]['roomName'])
  //   }
  //     )
  //     this.otStorageRooms = data['otStorage']['otStorageRooms'] 
  // }

    
    //if(!this.isAdd){
      if(data && data['otStorage'] && data['otStorage']['otStorageRooms'])
      this.otStorageRooms = data['otStorage']['otStorageRooms'] 
            

      // console.log(this.OTMap.length, "length",this.otData['otRooms']['otRooms'].length);
      // if( this.otData && this.otData.rooomDeleteindex != null){
      //   this.OTMap.removeAt(this.otData.rooomDeleteindex)
      //   return
      // }
      if(data && data.otroomdeleteindex && data.otroomdeleteindex.length>1){
        data.otroomdeleteindex.forEach(element => {
          this.OTMap.removeAt(element)
        });
        return
      }
      // if(data && data.arraydelete && data.arraydelete.length>1){
      //   data.arraydelete.forEach(element => {
      //     this.OTMap.removeAt(element)
      //   });
      //   return
      // } 
      if(this.otData && this.otData['otRooms'] ){
        

        debugger
      if(this.otData['otRooms'].length > this.OTMap.length){
      
        for(let i=this.OTMap.length; i<this.otData['otRooms'].length;i++){
          this.OTMap.push(this.createOtMapping(this.otData['otRooms'][i].roomName))
        }
      } else {
       
        let OtMapfinallength=this.OTMap.length;
        for(let i=OtMapfinallength ; i>=this.otData['otRooms'].length ;i--){   
          // console.log(this.OTMap.length,"otmaploop",this.otData['otRooms'].length,"otdataloop")       
          this.OTMap.removeAt(i)
          
        }
        // for(let i= finalopdvalue ; i>= this.opdData['opdRooms'].length ;i--){
        
        //   this.OPDMap.removeAt(i)

        // }
        
      }
     debugger
     if(data && data['otRooms'] &&data['otRooms']['otRooms'])
    //  {
    //   if(this.otStorageRooms.length==1){
    //     debugger
    //     debugger
    //     this.OTMap.controls.map((element,index) => {
      
    //       element.get('roomName').setValue(data['otRooms']['otRooms'][index]['roomName'])
    //     }

    //       )
    //   } else {
      this.OTMap.controls.map((element,index) => {
      
          element.get('roomName').setValue(data['otRooms']['otRooms'][index]['roomName'])
        }

          )
      // }
    // }
  }


    //}

  }



  OTStatusChange(event:Event){
    const isChecked = (<HTMLInputElement>event.target).checked;
    this.OTisChecked = isChecked;
    // this.otMappingList.invalid
  }

  OPDStatusChange(event:Event){
    const isChecked = (<HTMLInputElement>event.target).checked;
    this.OPDisChecked = isChecked;
  }

  clearFormArray = (formArray: FormArray) => {
    while (formArray.length !== 0) {
      formArray.removeAt(0)
    }
  }

  dataOfopd(data){
    // debugger
    this.lastvalueopddata = this.opddatapass;
    this.opdData = data;
        this.opdMapping()
        return
        // if(this.lastvalueopddata && this.lastvalueopddata.opdStorageRooms)
        // this.opdData.otStorage =this.lastvalueopddata.opdStorageRooms
    // if(data && data['otRooms'] && data['otRooms']['opdRooms']){
    //   this.opdData = data['otRooms'];
    // }
    // if(data && data['otStorage'] && data['otStorage']['opdStorageRooms']){
    //   this.opdStorageRooms =[]
    //   this.opdStorageRooms = data['otStorage']['opdStorageRooms']
    // }
    // if(data && data['otRooms'] && data['otRooms']['opdRooms']){
    //   this.clearFormArray(this.OPDMap)
    //   for(let i=0; i<this.opdData['opdRooms'].length;i++){
    //     this.OPDMap.push(this.createOPDMapping(this.opdData['opdRooms'][i].roomName))
    //   }
    //   return
    // }
    // this.opdData = data;
    // console.log( this.opdData['opdRooms'], "this.opdData && this.opdData['opdRooms']");
    // this.opdStorageRooms= this.opdData.otStorage.opdStorageRooms
    

    if(this.OPDMap.length == 0){
      this.opdData = data;
        this.opdMapping()
        return
    }

    this.lastvalueopddata= this.opddatapass;
    // console.log(this.lastvalueopddata, "lastvalueof");
    
    // opdData['otRooms']['opdRooms']
    if(data && data['otRooms'] && data['otRooms']['opdRooms']){
      this.opdData = data['otRooms'];
      debugger
      // console.log(this.opdData.otStorage)
      if(this.opdData && !this.opdData.otStorage){
        
        if(this.lastvalueopddata && this.lastvalueopddata.opdStorageRooms)
        this.opdData.otStorage =this.lastvalueopddata.opdStorageRooms
        // console.log(this.opdData,"afterasing otroms");

      }
  }

    // console.log(data,"test 12",this.opdData);
    // this.OTmapping()
    
   // if(!this.isAdd){
      
      // console.log("edit mode",data)
      debugger
      if(data && data['otStorage'] && data['otStorage']['opdStorageRooms']){
      this.opdStorageRooms = data['otStorage']['opdStorageRooms'] 
        if(this.opdData && this.opdData['opdRooms'] ){
          if(this.opdStorageRooms.length ==1){
            // this.OPDMap.controls.map((element,index) => {
            //   // console.log(  "formarray",data,data['otRooms'])
            //   // debugger
            //   element.get('storageName').setValue(this.opdStorageRooms[0])
            //     element.get('roomName').setValue(data['otRooms']['opdRooms'][index]['roomName'])
            //   }
      
            //   )
            // this.clearFormArray(this.OPDMap)
            debugger
            // for(let i=1; i<this.opdData['opdRooms'].length;i++){
            //   // roomName    : room.roomName ? room.roomName : '',
            //   // storageName :[room.storageName? room.storageName : '' ,Validators.required]
            //   let room = {
            //     roomName: this.opdData['opdRooms'][i]['roomName'],
            //     storageName:this.opdStorageRooms[0]
            //   }
            //   this.OPDMap.push(this.patchOPDMapping(room))
            // }
          }
        }
    }
      // console.log(this.opdStorageRooms,"otstorageroom");

      // if( this.opdData && this.opdData.rooomDeleteindex != null){
      //   this.OPDMap.removeAt(this.opdData.rooomDeleteindex)
      //   return
      // }
      
      if(data && data.roomdeletearray && data.roomdeletearray.length>1){
        data.roomdeletearray.forEach(element => {
          this.OPDMap.removeAt(element)
        });
        return
      }
      // if(data && data.arraydelete && data.arraydelete.length>1){
      //   data.arraydelete.forEach(element => {
      //     this.OPDMap.removeAt(element)
      //   });
      //   return
      // }
      
      // console.log(this.opdData,this.opdData['opdRooms'], "test" );
      debugger
      // console.log(data['otRooms']['opdRooms'][0]['roomName'],"roomname");
      
      if(this.opdData && this.opdData['opdRooms'] ){
        debugger
        // console.log("test");
        
        

        
      if(this.opdData['opdRooms'].length > this.OPDMap.length){
        
        for(let i=this.OPDMap.length; i<this.opdData['opdRooms'].length;i++){
          this.OPDMap.push(this.createOPDMapping(this.opdData['opdRooms'][i].roomName))
        }
      } else {
        // console.log(this.OPDMap.length, "length",this.opdData['opdRooms'].length);
          // console.log(this.opdData['opdRooms'].length<this.OPDMap.length)
          let finalopdvalue=this.OPDMap.length;
          debugger
        for(let i= finalopdvalue ; i>= this.opdData['opdRooms'].length ;i--){
        
          this.OPDMap.removeAt(i)

        }
        // for(let i=Number(this.lastValueOFRoom); i >=Number(this.NumberOfOTRoom);i--){
        //   formArray.removeAt(i)
        // }
      }
      debugger
      if(data && data['otRooms'] && data['otRooms']['opdRooms'])
      this.OPDMap.controls.map((element,index) => {
        // console.log(  "formarray",data,data['otRooms'])
        // debugger
          element.get('roomName').setValue(data['otRooms']['opdRooms'][index]['roomName'])
        }

        )
    }


    //}
  }
  createOPDMapping(room): FormGroup {  
    return this.formBuilder.group({
      roomName    : room,
      storageName :[null,Validators.required]
    });
  }
  OTRooms(event){
    // console.log(event)
    
  }
  opdMapping(){
    this.isOPDMapped=true;
    // console.log(this.opdData)
    debugger
    let data
        // this.opdData.otStorage =this.lastvalueopddata.opdStorageRooms
        // console.log((!this.opdData['otRooms'] && !this.opdData['otRooms']['opdRooms']))
        if(this.opdData && !this.opdData['otRooms']){
        if(this.lastvalueopddata && this.lastvalueopddata.opdRooms){
          data  = this.lastvalueopddata.opdRooms;
        }
      } else {
        data  = this.opdData['otRooms']['opdRooms'];
      }
    // console.log(this.OPDMap,"opdmap");
    if(this.opdData && this.opdData['otStorage'] &&this.opdData['otStorage']['opdStorageRooms'])
    this.opdStorageRooms = this.opdData['otStorage']['opdStorageRooms']
    this.clearFormArray(this.OPDMap)
    // console.log(data,"push");
    
      data.forEach((element) => { this.OPDMap.push(this.createOPDMapping(element.roomName)) 
    });
    // console.log(this.OPDMap);
    // this.opdData['opdRooms'] =this.opdData['otRooms']['opdRooms'];
    if(this.opdData && !this.opdData['otRooms']){
      if(this.lastvalueopddata && this.lastvalueopddata.opdRooms){
        this.opdData['opdRooms']  = this.lastvalueopddata.opdRooms;
      }
    } else {
      this.opdData['opdRooms']  = this.opdData['otRooms']['opdRooms'];
    }
  }
  // OTmapping(){
  //   this.isOTMapped=true;
  //   let data = this.otData['otRooms']['otRooms'];
  //   // this.otData['otRooms'] =this.otData['otRooms']['otRooms'];
  //   this.otStorageRooms = this.otData['otStorage']['otStorageRooms']
  //   this.clearFormArray(this.OTMap)
  //     data.forEach((element) => { this.OTMap.push(this.createOtMapping(element.roomName)) 
  //   });
  //   this.otData['otRooms'] =this.otData['otRooms']['otRooms'];
  // }
  validateDecontamination(){
    if (this.cssd.get('isDecontaminationRoom').value) {
      this.cssd.get('decontaminationRoom').setValidators(Validators.required)
      this.cssd.get('decontaminationRoom').updateValueAndValidity();
    }
    else {
      // console.log("else");
      this.cssd.get('decontaminationRoom').setValue(null);
      this.cssd.get('decontaminationRoom').setValidators(null)
      this.cssd.get('decontaminationRoom').updateValueAndValidity();
    }
  }

  validatepackage(){

    if (this.cssd.get('isPackingAssemblyRoom').value) {
      this.cssd.get('packingAssemblyRoom').setValidators(Validators.required)
      this.cssd.get('storageRoom').setValidators(Validators.required)
      this.cssd.get('packingAssemblyRoom').updateValueAndValidity();
      this.cssd.get('storageRoom').updateValueAndValidity()

    }
    else {
      this.cssd.get('packingAssemblyRoom').setValue(null);
      this.cssd.get('storageRoom').setValue(null);
      this.cssd.get('packingAssemblyRoom').setValidators(null)
      this.cssd.get('storageRoom').setValidators(null)
      this.cssd.get('packingAssemblyRoom').updateValueAndValidity();
      this.cssd.get('storageRoom').updateValueAndValidity()
    }
  }

  saveLocDept(){
    // debugger
    if(this.CSSDisChecked){
      this.isSubmited = true;
      if(this.cssd.invalid){
        // this.cssd.markAsTouched()
        let obj = this.cssd.controls;
        Object.keys(obj).map(
          function (e) {
            return obj[e]
          }
        ).forEach((ele) => {
          ele.markAsTouched();
        })
        this.inputEl.nativeElement.focus()
        return
      }
      if(!this.cssd.get('isDecontaminationRoom').value && !this.cssd.get('isPackingAssemblyRoom').value){
        this.inputEl.nativeElement.focus()
        return
      }
    }


    // debugger
    if(this.OTisChecked){ 
      if(this.otComponent.NumberOfOTRoom > 15 || (this.otComponent.NumberOfOTRoom < 0 || this.otComponent.NumberOfOTRoom == null)){
        this.otcheckedloc.nativeElement.focus()
        if(this.otComponent.NumberOfOTRoom == undefined){
          this.otComponent.NumberOfOTRoom=null
        }
        return
      } else if(this.otComponent.NumberOfOTStorage > 15 || (this.otComponent.NumberOfOTStorage < 0 || this.otComponent.NumberOfOTStorage == null)){
        if(this.otComponent.NumberOfOTStorage == undefined){
          this.otComponent.NumberOfOTStorage=null
        }
        this.otcheckedloc.nativeElement.focus()
        return
      } else if(this.otComponent.OTRooms.invalid){
        // if(this.otComponent.OTRooms.invalid)
        this.otComponent.Save()
        this.otcheckedloc.nativeElement.focus()
        return
      } else if(!this.otComponent.isNumberOTStorageSaved){
        
        this.otComponent.saveStorage()
        this.otcheckedloc.nativeElement.focus()
        return
      } else if(this.OTMap.invalid){
        if(this.OPDisChecked)
        this.otcheckedloc.nativeElement.focus()
        return
      }
    }
    debugger
    if(this.OPDisChecked){ 
      if(this.opdComponent.NumberOfOTRoom > 15 || (this.opdComponent.NumberOfOTRoom < 0 || this.opdComponent.NumberOfOTRoom == null)){
        this.opdcheckedloc.nativeElement.focus()
        if(this.opdComponent.NumberOfOTRoom == undefined){
          this.opdComponent.NumberOfOTRoom=null
        }
        return
      } else if(this.opdComponent.NumberOfOTStorage > 15 || (this.opdComponent.NumberOfOTStorage < 0 || this.opdComponent.NumberOfOTStorage == null)){
        this.opdcheckedloc.nativeElement.focus()
        if(this.opdComponent.NumberOfOTStorage == undefined){
          this.opdComponent.NumberOfOTStorage=null
        }
        return
      }else if(!this.opdComponent.isNumberOTRoomSaved){
        this.opdcheckedloc.nativeElement.focus()
        this.opdComponent.Save()
        return
      } else if(!this.opdComponent.isNumberOTStorageSaved){
        this.opdcheckedloc.nativeElement.focus()
        this.opdComponent.saveStorage()
        return
      }
      if(this.OPDMap.invalid){
        // this.opdcheckedloc.nativeElement.focus()
        return
      }
    }
    if( this.OTisChecked && this.OTMap.length == 0   ){
      this.errorMsg ="Please Fill OT Details"
      // this.otcheckedloc.nativeElement.
      this.otcheckedloc.nativeElement.focus()
      return
    }
    if( this.OPDisChecked && this.OPDMap.length == 0  ){
      this.errorMsgOPD ="Please Fill OPD Details"
      return
    } 
    this.errorMsgOPD=""

    this.isSubmited = false;
    //console.log(this.otData, "otdata", this.opdStorageRooms, "opdStorageRooms")
    debugger
    let cssd            = this.CSSDisChecked ?  this.cssd.value : {};
    // opd data
    //console.log(this.opdData,"opddata", this.otData,"otdata" );
    let opdRooms
    let opdStorageRooms
    let opdMappingList 
    let otRooms
    let otStorageRooms
    let otMappingList
    if(this.isAdd){
      debugger
      if(this.OPDisChecked && this.opdData){
     opdRooms        = this.OPDisChecked ?  this.opdData['opdRooms'] : {}
     opdStorageRooms = this.OPDisChecked ? this.opdStorageRooms : {}
    opdMappingList  =  this.OPDisChecked ? this.OPDMap.value : {}
      }
    // ot data
    if(this.OTisChecked && this.otData){
     otRooms         = this.OTisChecked ? this.otData['otRooms'] : {};
     otStorageRooms  = this.OTisChecked ? this.otStorageRooms : {}
     otMappingList   = this.OTisChecked ? this.OTMap.value : {}
    }
    } else {
      debugger
      if(this.OPDisChecked && this.opdData){
      opdRooms        = this.OPDisChecked ? this.opdData['opdRooms'] : {}
      opdStorageRooms = this.OPDisChecked ? this.opdStorageRooms :{}
     opdMappingList    = this.OPDisChecked ? this.OPDMap.value : {}
      }
     // ot data
     if(this.OTisChecked && this.otData){
      otRooms         = this.OTisChecked ? this.otData['otRooms']:{};
      otStorageRooms  = this.OTisChecked ? this.otStorageRooms : {}
      otMappingList   = this.OTisChecked ? this.OTMap.value : {}
     }
    }
    // let otchecked = this.OTisChecked
    debugger
    let payload = {
      cssd,
    ot:{
      otRooms,
      otStorageRooms,
      otMappingList
    },
    opd:{
      opdRooms,
      opdStorageRooms,
      opdMappingList
    }
    }

    if(!this.OTisChecked){
      delete payload.ot;

    }
    if(!this.OPDisChecked){
      delete payload.opd;
    }

    this.loader.show()
    this.locationdepartmentService.createMapping(payload).subscribe(res => {
       this.loader.hide()
      if (res.status == Status.Success) {       
        // console.log(res);

        this.alertservice.ShowSuccessAlert(res.message);
        this.router.navigate(['/private/locationdepartmentconfig'])
      }
      else {
        // console.log(res,"error");
        this.alertservice.ShowErrorAlert(res.message);
        
      }
    })
  
  }
  

  navigateToviewPAge(){
    this.router.navigate(['/private/locationdepartmentconfig'])
  }



  getLocationsData():any{
    this.loader.show()
    this.locationdepartmentService.getLocationsData().subscribe(resp => {
    this.loader.hide()
    if(resp.data.cssd == null && resp.data.ot == null && resp.data.opd == null){
      this.CSSDisChecked=true;
    }
      if (resp.status == Status.Success && !(resp.data.cssd == null && resp.data.ot == null && resp.data.opd == null)) {       
        
        this.isAdd = false;
        if(resp.data.cssd != null)
        this.CSSDisChecked=true;
        if(resp.data.cssd!=null){
          this.cssd.patchValue(resp.data.cssd)
          
        }
       
       
        

        if(resp.data.ot != null){
        this.otdatapass=resp.data.ot;
        // this.otdatapass = resp.data.ot
        if(this.otdatapass){
          this.OTisChecked= true;
        }
        // console.log(this.otdatapass)
        // console.log(this.otdatapass.otMappingList)
                // ot mapping
                if(this.otdatapass && this.otdatapass.otMappingList){
                  this.otData = this.otdatapass
                  this.otStorageRooms = this.otdatapass.otStorageRooms          
                  this.isOTMapped=true;
                  this.otdatapass.otMappingList.forEach((element) => { this.OTMap.push(this.patchOtMapping(element))})
                  }
        }

        if(resp.data.opd != null){
          this.opddatapass = resp.data.opd
        if(this.opddatapass){
          this.OPDisChecked = true;
        }
                  // opd mapping
                  if(this.opddatapass && this.opddatapass.opdMappingList){
                    this.opdData = this.opddatapass
                    // console.log(this.opdData,"test opd mapping on changes");
                    
                    this.opdStorageRooms = this.opdData.opdStorageRooms          
                    this.isOPDMapped=true;
                    this.opddatapass.opdMappingList.forEach((element) => { this.OPDMap.push(this.patchOPDMapping(element))})
                    // this.opdDataPass12.opdStorageRooms.forEach((element) => { this.OTStorage.push(this.patchOTStorage(element))})
                    }
        
      }
        












      }
      else {
        this.isAdd = true
      }
    })
  }

  patchOtMapping(room): FormGroup {  
    // console.log(room,"room in");
    
    return this.formBuilder.group({
      roomName    : room.roomName ? room.roomName : '',
      storageName :[room.storageName? room.storageName : '' ,Validators.required]
    });
  }

  patchOPDMapping(room): FormGroup {  
    return this.formBuilder.group({
      roomName    : room.roomName ? room.roomName : '',
      storageName :[room.storageName? room.storageName : '' ,Validators.required]
    });
  }





  cssdchanged(){
    // console.log(this.CSSDisChecked,"CSSDisChecked")
    // 
  }
}
// opdData?.otStorage?.opdStorageRooms