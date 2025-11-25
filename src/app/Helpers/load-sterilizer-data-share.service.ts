import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoadSterilizerDataShareService {

  private loadMachines: any[] = [];
  private appData: any = {};

  constructor() {
    let sessionData = this.getDataFromSessionStorage('loadMachines');
    if (sessionData) {
      this.loadMachines = JSON.parse(sessionData);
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
    if (key == 'loadMachines') {
      sessionStorage.setItem(key, JSON.stringify(this.loadMachines));
    }
    else {
      sessionStorage.setItem(key, JSON.stringify(this.appData));
    }
  }

  addMachine(machine) {
    machine.items = [];
    this.loadMachines.push(machine);
    this.saveDataToSessionStorage('loadMachines');
  }

  removeMachine(id: string) {
    let machine = this.findMachine(id);
    if (machine) {
      this.loadMachines.splice(this.loadMachines.indexOf(machine), 1);
      this.saveDataToSessionStorage('loadMachines');
    }
  }
  removeAllMachines() {
    this.loadMachines = [];
    this.saveDataToSessionStorage('loadMachines');
  }
  addItemToMachine(cartId: string, itemDetail: any) {
    console.log(itemDetail);
    let machine = this.findMachine(cartId);
    if (machine) {
      machine.items.push(itemDetail);
      this.saveDataToSessionStorage('loadMachines');
    }
  }

  findMachine(id: string): any {
    return this.loadMachines.find(m => m.id == id);
  }

  removeItemFromMachine(machineId: string, itemId: string) {
    let machine = this.findMachine(machineId);
    if (machine) {
      let item = machine.items.find(m => m.barCode == itemId);
      if (item) {
        machine.items.splice(machine.items.indexOf(item), 1);
        this.saveDataToSessionStorage('loadMachines');
      }
    }
  }

  getLoadMachines(): any[] {
    return this.loadMachines;
  }

  isMachineExists(id: string): boolean {
    let machine = this.findMachine(id);
    return machine ? true : false;
  }

  isItemExists(id: string): boolean {
    let isExist = false;
    this.loadMachines.forEach(machine => {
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
    return this.loadMachines.length;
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
