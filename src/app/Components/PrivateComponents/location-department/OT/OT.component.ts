import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef, Output,Input, EventEmitter} from '@angular/core';
import { FormArray, FormBuilder, FormGroup,Validators } from '@angular/forms';
declare var $: any
@Component({
  selector: 'app-OT',
  templateUrl: './OT.component.html',
  styleUrls: ['./OT.component.css']
})
export class OTComponent implements OnInit {
@Output() otToCreateLocationDepartment = new EventEmitter();
@Output() otToCreateLocationDepartmentOTrooms = new EventEmitter();
@Input() opdDataPass: any;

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
         'otRooms': new FormArray([]),
  })

  this.OTFormNumberofStorage = this.formBuilder.group({
          'otStorageRooms': new FormArray([]),
  })
  
  }

  ngOnChanges() {
    // console.log(this.opdDataPass, "ngOnChanges");
    debugger
    if(this.opdDataPass && this.opdDataPass.otRooms){
      this.NumberOfOTRoom = this.opdDataPass.otRooms.length;
      this.lastValueOFRoom = this.opdDataPass.otRooms.length;
     
      this.lastNumberOfOTRoomsData = this.opdDataPass
      // console.log(this.lastNumberOfOTRoomsData,"ngonchanges call lastnumber otRooms");
      
      this.opdDataPass.otRooms.forEach((element) => { this.OTRooms.push(this.patchOTRoom(element))})
      this.OTForm.disable()
      this.isNumberOTRoomSaved = true;
      this.isSubmitedOTRooms = true
      }

      if(this.opdDataPass && this.opdDataPass.otStorageRooms){
        
        this.lastNumberOfOTStorageData = this.opdDataPass
        // console.log(this.lastNumberOfOTRoomsData,"ngonchanges call lastnumber otStorageRooms");

        this.NumberOfOTStorage = this.opdDataPass.otStorageRooms.length;
        this.lastValueOFStorage = this.opdDataPass.otStorageRooms.length;
        this.opdDataPass.otStorageRooms.forEach((element) => { this.OTStorage.push(this.patchOTStorage(element))})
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

  createOTRoom(): FormGroup {  
    return this.formBuilder.group({
      id      : [0],
      roomName: [null,Validators.required],
    });
  }

  createOTStorage(): FormGroup {  
    return this.formBuilder.group({
      id         : [0],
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
    return this.OTFormNumberofStorage.get('otStorageRooms') as FormArray;
  }

  
  get OTRooms() {
    return this.OTForm.get('otRooms') as FormArray;
  }
  
  ngOnInit(): void {
   
  }



numberOnly(event): boolean {
  this.duplicateerrormessage=""
  this.duplicateerrormessageOT=""
  const charCode = (event.which) ? event.which : event.keyCode;
  // console.log(charCode);
  if (charCode > 31 && (charCode < 48 || charCode > 57)) {
    return false;
  }
  return true;

}
numberstorae(number){
  console.log(number)
  this.NumberOfOTStorage =number
}
numberOnly1(event) {
 
  
    // return false
  }
 
// }

numberAllowed(number){
//   // const data = [1, 2, 3, 4, 5, 6,7,8,9,10] as const;
//   // const rangeType20 = Array.from(Array(20).keys()) as const;
//  let test= new Array(10).fill(0).map((_, i) => i+1).join(" | ")
//  let P = typeof test[Number(number)]
//  type MyRange = 1|2|3|4|5|6|7|8|9|10
// let od= Number(number)
// let myVar:MyRange = number; // oops, error :);
// console.log(myVar,"myVar");


//   // type P = typeof data[number];
//   console.log(test,"array", number,"number")
// const pattern = /[0-9\+\-\ ]/;
// let inputChar = String.fromCharCode(event.key);

if ( Number(this.NumberOfOTStorage)>15) {
  number.preventDefault();
}
}


valueChange(value){
  this.duplicateerrormessageOT=""
// console.log(this.NumberOfOTRoom,"value")
if(this.NumberOfOTRoom<=0){
  return  
}
  if(Number(this.NumberOfOTRoom)>15){
    return
  }
  // if(this.nu)
  // console.log(this.NumberOfOTRoom, "NumberOfOTRoom");
  
  // if(this.NumberOfOTRoom > 16){
  //   console.log(this.NumberOfOTRoom, "NumberOfOTRoom 16");
  //   return
  // } 
 
      // console.log(this.NumberOfOTRoom ,"numberofotrromm", this.lastValueOFRoom,"lastvalue");
debugger
  if(Number(this.NumberOfOTRoom)>0 ){
    // console.log(this.NumberOfOTRoom ,"numberofotrromm", this.lastValueOFRoom,"lastvalue");

    if(Number(this.NumberOfOTRoom) >Number(this.lastValueOFRoom)){
      // console.log();
      
  for(let i=Number(this.lastValueOFRoom); i<Number(this.NumberOfOTRoom);i++){
    this.addRoom()
  } 

} else{
  // console.log(this.NumberOfOTRoom ,"numberofotrromm", this.lastValueOFRoom,"lastvalue");
  
  this.RemoveLastControls(this.OTRooms)
  return;
  }

  this.lastValueOFRoom= this.NumberOfOTRoom
  
} else{
 this.clearFormArray(this.OTRooms)
 this.lastValueOFRoom =0
}
  
}



valueChangeStorage(value){
  this.duplicateerrormessage=""
  if(this.NumberOfOTStorage<=0){
    return  
  }
  if(this.NumberOfOTStorage>10){
    return
  }
  // console.log(this.NumberOfOTStorage, "NumberOfOTRoom 10");
  // if(this.NumberOfOTStorage > 10){
  //   console.log(this.NumberOfOTStorage, "NumberOfOTRoom 10");
  //   return
  // }
      // console.log(this.NumberOfOTStorage ,"numberofotrromm", this.lastValueOFStorage,"lastvalue");

  if(Number(this.NumberOfOTStorage)>0 ){
    // console.log(this.NumberOfOTStorage ,"numberofotrromm", this.lastValueOFStorage,"lastvalue");

    if(Number(this.NumberOfOTStorage) >Number(this.lastValueOFStorage)){
      // console.log();
      
  for(let i=Number(this.lastValueOFStorage); i<Number(this.NumberOfOTStorage);i++){
    this.addStorage()
  } 

} else{
  // console.log(this.NumberOfOTStorage ,"numberofotrromm", this.lastValueOFStorage,"lastvalue");
  
  this.RemoveLastControlsStorage(this.OTStorage)
  return;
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
  this.indexesroomdelete.push(i)
  const rooms = this.OTRooms
  if (rooms.length > 0  ) {
    rooms.removeAt(i)
    // if(rooms.length ==0){
    //   this.NumberOfOTRoom = null
    //   this.lastValueOFRoom= null
    // }else {
    this.NumberOfOTRoom = rooms.length
    this.lastValueOFRoom= rooms.length
    // }
  } else {
  }
}


public removeStorage(i: number) {
  const rooms = this.OTStorage
  this.indexesroomdeletestorage.push(i)
  if (rooms.length > 0  ) {
    rooms.removeAt(i)
    this.NumberOfOTStorage = rooms.length
    this.lastValueOFStorage= rooms.length
  } else {
  }
}

duplicateerrormessageOT =""
Save() {
  if(this.NumberOfOTRoom <= 0){
    return
  }
  if(this.NumberOfOTRoom > 15){
    return
  }
  debugger
  // console.log("test",this.OTForm.value);

 if(this.OTForm.valid){

  let subItems=(<FormArray>this.OTForm.get('otRooms')).controls.map(c =>{
    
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
    this.duplicateerrormessageOT="OT Room with same name already exist.";
    return;
   }
   else{
    this.duplicateerrormessageOT="";
   }
  //  $("#filesave").modal('show');

  // console.log("test",this.OTForm.value);
  // sessionStorage.setItem("OTForm",this.OTForm.value)
  this.isNumberOTRoomSaved= true;
  // console.log();
  this.OTForm.disable()
  
  this.NumberOfOTRoomsData= this.OTForm.value;
  this.isSubmitedOTRooms = true;
  let rooomDeleteindex =this.rooomDeleteindex
  let arrayindexotroom = this.indexesroomdelete
  if(this.isSubmitedOTRooms && this.isSubmitedOTStorage){
    this.otToCreateLocationDepartment.emit({otRooms:this.NumberOfOTRoomsData,otStorage: this.NumberOfOTStorageData,rooomDeleteindex:rooomDeleteindex,otroomdeleteindex:arrayindexotroom})
    this.rooomDeleteindex= null;
    this.indexesroomdelete=[]
  }

  this.otToCreateLocationDepartmentOTrooms.emit({otRooms:this.NumberOfOTRoomsData})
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








duplicateerrormessage = ""


saveStorage() {
  if(this.NumberOfOTStorage <= 0){
    return
  }
  if(this.NumberOfOTStorage > 10){
    return
  }
  // console.log("test",this.OTFormNumberofStorage.value);
  // console.log("test",this.OTStorage.value);
//   this.OTFormNumberofStorage = this.formBuilder.group({
//     'otStorageRooms': new FormArray([]),
// })
 if(this.OTFormNumberofStorage.valid){
  // let subItems = this.OTFormNumberofStorage.value;
    let subItems=(<FormArray>this.OTFormNumberofStorage.get('otStorageRooms')).controls.map(c =>{
    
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
    this.duplicateerrormessage="OT Storage with same name already exist.";
    return;
   }
   else{
    this.duplicateerrormessage="";
   }
  // $("#filesaveotstorage").modal('show');
  

  // console.log("test",this.OTFormNumberofStorage.value);
  this.isNumberOTStorageSaved = true;
  this.OTStorage.disable();
  this.NumberOfOTStorageData= this.OTFormNumberofStorage.value;
  let storagedeletearray = this.indexesroomdeletestorage
  this.isSubmitedOTStorage = true;
  if(this.isSubmitedOTRooms && this.isSubmitedOTStorage){
    this.otToCreateLocationDepartment.emit({otRooms:this.NumberOfOTRoomsData,otStorage: this.NumberOfOTStorageData,arraydelete:storagedeletearray})
  }
  this.indexesroomdeletestorage = []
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
  // console.log(this.NumberOfOTRoom,"NumberOfOTRoom",this.lastValueOFRoom, "lastValueOFRoom")
  debugger
  if(this.opdDataPass && this.opdDataPass.otRooms)
  this.lastNumberOfOTRoomsData = this.opdDataPass
  // console.log(this.lastNumberOfOTRoomsData, "lastNumberOfOTRoomsData")
  if(!this.lastNumberOfOTRoomsData){
    this.clearFormArray(this.OTRooms)
    this.lastValueOFRoom =0;
    this.NumberOfOTRoom  =0;
   } else {
    // console.log(this.lastNumberOfOTRoomsData, "Test");
    this.clearFormArray(this.OTRooms)
    this.lastValueOFRoom =0;
    // this.NumberOfOTRoom  =0;


    // consol

    // console.log(this.lastNumberOfOTRoomsData.otRooms, "rooms");
    this.NumberOfOTRoom= this.lastNumberOfOTRoomsData.otRooms.length;
    this.lastValueOFRoom = this.lastNumberOfOTRoomsData.otRooms.length
    // console.log(this.lastNumberOfOTRoomsData.otRooms.length,"length")
    // this.lastNumberOfOTRoomsData = this.lastNumberOfOTRoomsData.Rooms.length; 
    this.lastNumberOfOTRoomsData.otRooms.forEach((element) => { this.OTRooms.push(this.previousStateOTRoom(element.roomName)) 
    });
   }
}



previousStateOTRoom(room): FormGroup {  
  return this.formBuilder.group({
    id      : [0],
    roomName: [room,Validators.required],
  });
}



editOTStorageRoom(){
  this.isNumberOTStorageSaved= false
  this.OTStorage.enable()  
  // this.NumberOfOTRoom.i
  this.lastNumberOfOTStorageData= this.NumberOfOTStorageData    
}


OtStorageCancel(){
  if(this.opdDataPass && this.opdDataPass.otStorageRooms)
  this.lastNumberOfOTStorageData = this.opdDataPass

  if(!this.lastNumberOfOTStorageData){
    this.clearFormArray(this.OTStorage)
    this.lastValueOFStorage = 0;
    this.NumberOfOTStorage  = 0;
   } else {
    // console.log(this.lastNumberOfOTStorageData, "lastNumberOfOTStorageData");
    this.clearFormArray(this.OTStorage)
    this.lastValueOFStorage =this.lastNumberOfOTStorageData.otStorageRooms.length;
    
    // console.log(this.lastNumberOfOTStorageData.otStorageRooms, "storage");
    this.NumberOfOTStorage= this.lastNumberOfOTStorageData.otStorageRooms.length;
    // console.log(this.lastNumberOfOTStorageData.otStorageRooms.length,"length")
    this.lastNumberOfOTStorageData.otStorageRooms.forEach((element) => { this.OTStorage.push(this.previousStateOTStorage(element.storageName)) 
    });
   }
}


previousStateOTStorage(storeroom): FormGroup {  
  return this.formBuilder.group({
    id         :[0],
    storageName: [storeroom,Validators.required],
  });
}
}
