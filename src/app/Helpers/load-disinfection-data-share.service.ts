import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoadDisinfectionDataShareService {

  private loaddisinfectionMachines: any[] = [];
  private appData: any = {};

  constructor() {
    let sessionData = this.getDataFromSessionStorage('loaddisinfectionMachines');
    if (sessionData) {
      this.loaddisinfectionMachines = JSON.parse(sessionData);
    }
    let sessionData1 = this.getDataFromSessionStorage('appDataLoad');
    if (sessionData1) {
      this.appData = JSON.parse(sessionData1);
    }
    else {
      this.appData = [];
    }
  }

  private getDataFromSessionStorage(key) {
    return sessionStorage.getItem(key);
  }
  private saveDataToSessionStorage(key) {
    if (key == 'loaddisinfectionMachines') {
      sessionStorage.setItem(key, JSON.stringify(this.loaddisinfectionMachines));
    }
    else {
      sessionStorage.setItem(key, JSON.stringify(this.appData));
    }
  }

  addMachine(machine) {
    machine.items = [];
    this.loaddisinfectionMachines.push(machine);
    this.saveDataToSessionStorage('loaddisinfectionMachines');
  }

  removeMachine(id: string) {
    let machine = this.findMachine(id);
    if (machine) {
      this.loaddisinfectionMachines.splice(this.loaddisinfectionMachines.indexOf(machine), 1);
      this.saveDataToSessionStorage('loaddisinfectionMachines');
    }
  }
  removeAlldisinfectionMachines() {
    this.loaddisinfectionMachines = [];
    this.saveDataToSessionStorage('loaddisinfectionMachines');
  }
  addItemToMachine(cartId: string, itemDetail: any) {
    console.log(itemDetail);
    let machine = this.findMachine(cartId);
    if (machine) {
      machine.items.push(itemDetail);
      this.saveDataToSessionStorage('loaddisinfectionMachines');
    }
  }

  findMachine(id: string): any {
    return this.loaddisinfectionMachines.find(m => m.id == id);
  }

  removeItemFromMachine(machineId: string, itemId: string) {
    let machine = this.findMachine(machineId);
    if (machine) {
      let item = machine.items.find(m => m.barCode == itemId);
      if (item) {
        machine.items.splice(machine.items.indexOf(item), 1);
        this.saveDataToSessionStorage('loaddisinfectionMachines');
      }
    }
  }

  getLoaddisinfectionMachines(): any[] {
    return this.loaddisinfectionMachines;
  }

  isMachineExists(id: string): boolean {
    let machine = this.findMachine(id);
    return machine ? true : false;
  }

  isItemExists(id: string): boolean {
    let isExist = false;
    this.loaddisinfectionMachines.forEach(machine => {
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
    return this.loaddisinfectionMachines.length;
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
    this.saveDataToSessionStorage('appDataLoad');
  }

  getData(key: string) {
    if (this.appData) {
      return this.appData[key];
    }
    return null;
  }

  removeData(key: string) {
    if (this.appData[key]) {
      delete this.appData[key];
      this.saveDataToSessionStorage('appDataLoad');
    }
  }

  removeAllData() {
    for (let obj in this.appData) {
      delete this.appData[obj];
    }
    this.saveDataToSessionStorage('appDataLoad');
  }
}
