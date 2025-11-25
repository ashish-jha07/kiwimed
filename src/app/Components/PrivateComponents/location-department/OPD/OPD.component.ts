import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef, Output,Input, EventEmitter} from '@angular/core';
import { FormArray, FormBuilder, FormGroup,Validators } from '@angular/forms';
declare var $: any
@Component({
  selector: 'app-OPD',
  templateUrl: './OPD.component.html',
  styleUrls: ['./OPD.component.css']
})
export class OPDComponent implements OnInit {
@Output() opdToCreateLocationDepartment = new EventEmitter();
@Input() opdDataPass12: any;

NumberOfOTRoom           : number;
lastValueOFRoom          : number = 0;
NumberOfOTStorage        : number;
lastValueOFStorage       : number = 0;
OTForm                   : FormGroup;
OTFormNumberofStorage    : FormGroup;
NumberOfOTRoomsData      : any;
lastNumberOfOTRoomsData  : any;
lastNumberOfOTStorageData: any;
NumberOfOTStorageData    : any;
isSubmitedOTRooms        : boolean;
isSubmitedOTStorage      : boolean;
isNumberOTRoomSaved      : boolean;
isNumberOTStorageSaved   : boolean;
rooomDeleteindex         : number = null;
indexesroomdelete         =[];
indexesroomdeletestorage  =[];

  constructor(    private formBuilder: FormBuilder){
   this.OTForm = this.formBuilder.group({
          'opdRooms': new FormArray([]),
  })

  this.OTFormNumberofStorage = this.formBuilder.group({
    'opdStorageRooms': new FormArray([]),
  })
  
  }


  createOTRoom(): FormGroup {  
    return this.formBuilder.group({
      id  : [0],
      roomName: [null,Validators.required],
    });
  }

  createOTStorage(): FormGroup {  
    return this.formBuilder.group({
      id : [0],
      storageName: [null,Validators.required],
    });
  }

  addStorage(): void {    
    this.OTStorage.push(this.createOTStorage());
  }

  addRoom(): void {
    this.OTRooms.push(this.createOTRoom());
  }

  get OTStorage() {
    return this.OTFormNumberofStorage.get('opdStorageRooms') as FormArray;
  }

  
  get OTRooms() {
    return this.OTForm.get('opdRooms') as FormArray;
  }
  
  ngOnInit(): void {
   

  }


  ngOnChanges() {
    if(this.opdDataPass12 && this.opdDataPass12.opdRooms){
      this.NumberOfOTRoom = this.opdDataPass12.opdRooms.length;
      this.lastValueOFRoom = this.opdDataPass12.opdRooms.length;
      // this.last
      this.lastNumberOfOTRoomsData = this.opdDataPass12
      this.opdDataPass12.opdRooms.forEach((element) => { this.OTRooms.push(this.patchOTRoom(element))})

      this.OTForm.disable()
      this.isNumberOTRoomSaved = true;
      this.isSubmitedOTRooms = true
      }

      if(this.opdDataPass12 && this.opdDataPass12.opdStorageRooms){
        this.lastNumberOfOTStorageData = this.opdDataPass12
        this.NumberOfOTStorage = this.opdDataPass12.opdStorageRooms.length;
        this.lastValueOFStorage = this.opdDataPass12.opdStorageRooms.length;
        this.opdDataPass12.opdStorageRooms.forEach((element) => { this.OTStorage.push(this.patchOTStorage(element))})
        this.OTStorage.disable()
        this.isNumberOTStorageSaved = true
        this.isSubmitedOTStorage = true;
        }
  }
  patchOTStorage(storeroom): FormGroup {  
    return this.formBuilder.group({
      id         : [storeroom.id],
      storageName: [storeroom.storageName,Validators.required],
    });
  }

  patchOTRoom(data): FormGroup {  
      return this.formBuilder.group({
        id      : [data.id],
        roomName: [data.roomName,Validators.required],
      });
    }

numberOnly(event): boolean {
  const pattern = /^([1-9]|1[0-5])$/;
  // console.log(this.NumberOfOTStorage);
  
  // console.log(pattern.test(new String(this.NumberOfOTStorage)));
  this.duplicateerrormessage=""
  this.duplicateerrormessageOT=""
  const charCode = (event.which) ? event.which : event.keyCode;
  // console.log(charCode);
  if (charCode > 31 && (charCode < 48 || charCode > 57)) {
    return false;
  }
  return true;

}


only1to15(number){
  // this.NumberOfOTStorage.
  const pattern = /^([1-9]|1[0-5])$/;
  // console.log(this.NumberOfOTStorage);
  // console.log("test12");
  
  // console.log(pattern.test(new String(this.NumberOfOTStorage)));

  // console.log(pattern.test(number));
  
}


valueChange(value){

  if(this.NumberOfOTRoom<=0){
    return  
  }
  if(Number(this.NumberOfOTRoom)>15){
    return
  }
  if(Number(this.NumberOfOTRoom)>0 ){
    // console.log(this.NumberOfOTRoom ,"numberofotrromm", this.lastValueOFRoom,"lastvalue");

    if(Number(this.NumberOfOTRoom) >Number(this.lastValueOFRoom) ){
      // console.log();
      
  for(let i=Number(this.lastValueOFRoom); i<Number(this.NumberOfOTRoom);i++){
    this.addRoom()
  } 

} else{
  // console.log(this.NumberOfOTRoom ,"numberofotrromm", this.lastValueOFRoom,"lastvalue");
  
  this.RemoveLastControls(this.OTRooms)
  return
  }

  this.lastValueOFRoom= Number(this.NumberOfOTRoom)
  
} else{
 this.clearFormArray(this.OTRooms)
 this.lastValueOFRoom =0
}
  
}



valueChangeStorage(value){
  if(this.NumberOfOTStorage<=0){
    return  
  }
  if(this.NumberOfOTStorage>10){
    return
  }
  if(Number(this.NumberOfOTStorage)>0 ){
    // console.log(this.NumberOfOTStorage ,"numberofotrromm", this.lastValueOFStorage,"lastvalue");

    if(Number(this.NumberOfOTStorage) >Number(this.lastValueOFStorage) ){
      // console.log();
      
  for(let i=Number(this.lastValueOFStorage); i<Number(this.NumberOfOTStorage);i++){
    this.addStorage()
  } 

} else{
  // console.log(this.NumberOfOTStorage ,"numberofotrromm", this.lastValueOFStorage,"lastvalue");
  
  this.RemoveLastControlsStorage(this.OTStorage)
  return
  }

  this.lastValueOFStorage= Number(this.NumberOfOTStorage)
  
} else{
 this.clearFormArray(this.OTStorage)
 this.lastValueOFStorage =0
}
  
}



clearFormArray = (formArray: FormArray) => {
  while (formArray.length !== 0) {
    formArray.removeAt(0)
  }
}

RemoveLastControls = (formArray: FormArray) => {
  for(let i=Number(this.lastValueOFRoom); i >=Number(this.NumberOfOTRoom);i--){
    formArray.removeAt(i)
  }
  this.lastValueOFRoom= Number(this.NumberOfOTRoom)
}

RemoveLastControlsStorage = (formArray: FormArray) => {
  for(let i=Number(this.lastValueOFStorage); i >=Number(this.NumberOfOTStorage);i--){
    formArray.removeAt(i)
  }
  this.lastValueOFStorage= Number(this.NumberOfOTStorage)
}

counter(i: number){
  return new Array(i);
}

public removeRoom(i: number) {
  this.rooomDeleteindex = i;
  this.indexesroomdelete.push(i);
  const rooms = this.OTRooms
  if (rooms.length > 0  ) {
    rooms.removeAt(i)
    this.NumberOfOTRoom = rooms.length
    this.lastValueOFRoom= rooms.length
  } else {
  }
}


public removeStorage(i: number) {
  this.indexesroomdeletestorage.push(i)
  const rooms = this.OTStorage
  if (rooms.length > 0  ) {
    rooms.removeAt(i)
    this.NumberOfOTStorage = rooms.length
    this.lastValueOFStorage= rooms.length
  } else {
  }
}

duplicateerrormessageOT=""
Save() {
  if(this.NumberOfOTRoom<=0){
    return
  }
  if(this.NumberOfOTRoom>15){
    return
  }
  debugger
  // console.log("test",this.OTForm.value);

 if(this.OTForm.valid){
  let subItems=(<FormArray>this.OTForm.get('opdRooms')).controls.map(c =>{
    
    return c.get('roomName').value!=null?c.get('roomName').value.toLowerCase().trim():c.get('roomName').value;
 
     });
  const results = [];
    
    subItems.forEach(element => {
      if (element !== '') {
        results.push(element);
      }
    });
    subItems=results;
    
    let isDuplicatesubcat=subItems.some(function(item, idx){ 
          return subItems.indexOf(item) != idx 
      });
   if(isDuplicatesubcat){
    this.duplicateerrormessageOT="OPD Room with same name already exist.";
    return;
   }
   else{
    this.duplicateerrormessageOT="";
   }
  //  $("#filesaveopd").modal('show');
  // console.log("test",this.OTForm.value);
  // sessionStorage.setItem("OTForm",this.OTForm.value)
  this.isNumberOTRoomSaved= true;
  let rooomDeleteindex =this.rooomDeleteindex
  let roomdeletevalueindex=this.indexesroomdelete;
  this.OTForm.disable()
  
  this.NumberOfOTRoomsData= this.OTForm.value;
  this.isSubmitedOTRooms = true;
  if(this.isSubmitedOTRooms && this.isSubmitedOTStorage){
    this.opdToCreateLocationDepartment.emit({otRooms:this.NumberOfOTRoomsData,otStorage: this.NumberOfOTStorageData,rooomDeleteindex:rooomDeleteindex,roomdeletearray:roomdeletevalueindex})
    this.rooomDeleteindex= null;
    this.indexesroomdelete=[];
  }
 } 
else{
  // console.log("test",this.OTForm.value);
  this.isSubmitedOTRooms = false;
    let obj = this.OTForm.controls;
    Object.keys(obj).map(
      function (e) {
        return obj[e]
      }
    ).forEach((ele) => {
      ele.markAsTouched();
    })
  
}
}









duplicateerrormessage

saveStorage() {
  if(this.NumberOfOTStorage<=0){
    return
  }
  if(this.NumberOfOTStorage > 10){
    return
  }
  // console.log("test",this.OTFormNumberofStorage.value);
  // console.log("test",this.OTStorage.value);
  
 if(this.OTFormNumberofStorage.valid){
  let subItems=(<FormArray>this.OTFormNumberofStorage.get('opdStorageRooms')).controls.map(c =>{
    
    return c.get('storageName').value!=null?c.get('storageName').value.toLowerCase().trim():c.get('storageName').value;
 
     });
  const results = [];
    
    subItems.forEach(element => {
      if (element !== '') {
        results.push(element);
      }
    });
    subItems=results;
    
    let isDuplicatesubcat=subItems.some(function(item, idx){ 
          return subItems.indexOf(item) != idx 
      });
   if(isDuplicatesubcat){
    this.duplicateerrormessage="OPD Storage with same name already exist.";
    return;
   }
   else{
    this.duplicateerrormessage="";
   }
  //  $("#filesaveOPDstorage").modal('show');
   let deletestoragebyindex = this.indexesroomdeletestorage
  // console.log("test",this.OTFormNumberofStorage.value);
  this.isNumberOTStorageSaved = true;
  this.OTStorage.disable();
  this.NumberOfOTStorageData= this.OTFormNumberofStorage.value;

  this.isSubmitedOTStorage = true;
  if(this.isSubmitedOTRooms && this.isSubmitedOTStorage){
    this.opdToCreateLocationDepartment.emit({otRooms:this.NumberOfOTRoomsData,otStorage: this.NumberOfOTStorageData,arraydelete:deletestoragebyindex})
  }
  this.indexesroomdeletestorage=[]
 } 
else{
  this.isSubmitedOTStorage = false;
    let obj = this.OTFormNumberofStorage.controls;
    Object.keys(obj).map(
      function (e) {
        return obj[e]
      }
    ).forEach((ele) => {
      ele.markAsTouched();
    })
  
}
}



editOTRoom(){
  this.isNumberOTRoomSaved= false
  this.OTForm.enable()
  
  this.lastNumberOfOTRoomsData= this.NumberOfOTRoomsData
  
}

OtRoomCancel(){
  debugger
  if(this.opdDataPass12 && this.opdDataPass12.opdRooms)
  this.lastNumberOfOTRoomsData = this.opdDataPass12

  if(!this.lastNumberOfOTRoomsData){
    this.clearFormArray(this.OTRooms)
    this.lastValueOFRoom =0;
    this.NumberOfOTRoom  =0;
   } else {
    // console.log(this.lastNumberOfOTRoomsData, "Test");
    this.clearFormArray(this.OTRooms)
    // this.lastValueOFRoom =0;
    // this.NumberOfOTRoom  =0;
    // console.log(this.lastNumberOfOTRoomsData.opdRooms, "rooms");
    this.NumberOfOTRoom= this.lastNumberOfOTRoomsData.opdRooms.length;
    this.lastValueOFRoom =this.lastNumberOfOTRoomsData.opdRooms.length
    // console.log(this.lastNumberOfOTRoomsData.opdRooms.length,"length")
    // this.lastNumberOfOTRoomsData = this.lastNumberOfOTRoomsData.Rooms.length; 
    this.lastNumberOfOTRoomsData.opdRooms.forEach((element) => { this.OTRooms.push(this.previousStateOTRoom(element)) 
    });
   }
}



previousStateOTRoom(room): FormGroup {  
  return this.formBuilder.group({
    id      : [room.id ? room.id : 0],
    roomName: [room.roomName ? room.roomName : '',Validators.required],
  });
}



editOTStorageRoom(){
  this.isNumberOTStorageSaved= false
  this.OTStorage.enable()  
  // this.NumberOfOTRoom.i
  this.lastNumberOfOTStorageData= this.NumberOfOTStorageData    
}


OtStorageCancel(){
  if(this.opdDataPass12 && this.opdDataPass12.opdStorageRooms)
  this.lastNumberOfOTStorageData = this.opdDataPass12

  if(!this.lastNumberOfOTStorageData){
    this.clearFormArray(this.OTStorage)
    this.lastValueOFStorage = 0;
    this.NumberOfOTStorage  = 0;
   } else {
    // console.log(this.lastNumberOfOTStorageData, "lastNumberOfOTStorageData");
    this.clearFormArray(this.OTStorage)
    // this.lastValueOFStorage =0;
    
    // console.log(this.lastNumberOfOTStorageData.opdStorageRooms, "storage");
    this.NumberOfOTStorage= this.lastNumberOfOTStorageData.opdStorageRooms.length;
    this.lastValueOFStorage=this.lastNumberOfOTStorageData.opdStorageRooms.length;
    // console.log(this.lastNumberOfOTStorageData.opdStorageRooms.length,"length")
    this.lastNumberOfOTStorageData.opdStorageRooms.forEach((element) => { this.OTStorage.push(this.previousStateOTStorage(element)) 
    });
   }
}


previousStateOTStorage(storeroom): FormGroup {  
  return this.formBuilder.group({
    id         : [storeroom.id ?storeroom.id : 0],
    storageName: [storeroom.storageName ?storeroom.storageName : '' ,Validators.required],
  });
}
}
