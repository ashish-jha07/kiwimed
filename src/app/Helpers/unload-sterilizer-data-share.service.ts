import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UnloadSterilizerDataShareService {

  private unloadMachines: any[] = [];
  private appData: any = {};

  constructor() {
    let sessionData = this.getDataFromSessionStorage('unloadMachines');
    if (sessionData) {
      this.unloadMachines = JSON.parse(sessionData);
    }
    let sessionData1 = this.getDataFromSessionStorage('appDataUnLoad');
    if (sessionData1) {
      this.appData = JSON.parse(sessionData1);
    }
    else {
      this.appData = {};
    }
  }

  private getDataFromSessionStorage(key) {
    return sessionStorage.getItem(key);
  }
  private saveDataToSessionStorage(key) {
    if (key == 'unloadMachines') {
      sessionStorage.setItem(key, JSON.stringify(this.unloadMachines));
    }
    else {
      sessionStorage.setItem(key, JSON.stringify(this.appData));
    }
  }

  addMachine(machine) {
    machine.items = [];
    this.unloadMachines.push(machine);
    this.saveDataToSessionStorage('unloadMachines');
  }

  removeMachine(id: string) {
    let machine = this.findMachine(id);
    if (machine) {
      this.unloadMachines.splice(this.unloadMachines.indexOf(machine), 1);
      this.saveDataToSessionStorage('unloadMachines');
    }
  }
  removeAllMachines() {
    this.unloadMachines = [];
    this.saveDataToSessionStorage('unloadMachines');
  }
  addItemToMachine(cartId: string, itemDetail: any) {
    console.log(itemDetail);
    let machine = this.findMachine(cartId);
    if (machine) {
      machine.items.push(itemDetail);
      this.saveDataToSessionStorage('unloadMachines');
    }
  }

  findMachine(id: string): any {
    return this.unloadMachines.find(m => m.id == id);
  }

  removeItemFromMachine(machineId: string, itemId: string) {
    let machine = this.findMachine(machineId);
    if (machine) {
      let item = machine.items.find(m => m.barCode == itemId);
      if (item) {
        machine.items.splice(machine.items.indexOf(item), 1);
        this.saveDataToSessionStorage('unloadMachines');
      }
    }
  }

  getLoadMachines(): any[] {
    return this.unloadMachines;
  }

  isMachineExists(id: string): boolean {
    let machine = this.findMachine(id);
    return machine ? true : false;
  }

  isItemExists(id: string): boolean {
    let isExist = false;
    this.unloadMachines.forEach(machine => {
      if (!isExist) {
        let item = machine.items.find(m => m.barCode == id);
        if (item) {
          isExist = true;
        }
      }
    })
    return isExist;
  }

  isItemExistsInMachine(cartId: string, id: string): boolean {
    let isExist = false;

    let machine = this.findMachine(cartId);
    if (machine) {
      let item = machine.items.find(m => m.barCode == id);
      if (item) {
        isExist = true;
      }
    }
    return isExist;
  }

  getMachineCount() {
    return this.unloadMachines.length;
  }

  getMachineItems(id: string) {
    let machine = this.findMachine(id);
    if (machine) {
      return machine.items;
    }
    return [];
  }
  
  getMachineById(id: string) {
    let machine = this.findMachine(id);
    return machine;
  }
  
  setData(key: string, value: any) {
    if (!this.appData) {
      this.appData = {};
    }
    this.appData[key] = value;
    this.saveDataToSessionStorage('appDataUnLoad');
  }

  getData(key: string) {
    if (this.appData) {
      return this.appData[key];
    }
    return null;
  }

  //removeData(key: string) {
  //  if (this.appData[key]) {
  //    delete this.appData[key];
  //    this.saveDataToSessionStorage('appDataUnLoad');
  //  }
  //}

  //removeAllData() {
  //  for (let obj in this.appData) {
  //    delete this.appData[obj];
  //  }
  //  this.saveDataToSessionStorage('appDataUnLoad');
  //}

  getUnloadSterilizerState(machineId) {
    return JSON.parse(sessionStorage.getItem("unload-sterilizer-" + machineId));
  }

  savePageStateInLocalStorage(machineId,data) {
    return sessionStorage.setItem("unload-sterilizer-"+machineId,JSON.stringify(data));
  }
}
