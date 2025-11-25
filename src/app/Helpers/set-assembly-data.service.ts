import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SetAssemblyDataService {

  private setItems: any[] = [];
  private currentItem: any = {};
  private otherData: any = {};

  constructor() {
    let sessionData = this.getDataFromSessionStorage('SetAssemblyItems');
    if (sessionData) {
      this.setItems = JSON.parse(sessionData);
    }
    let currentItemsData = this.getDataFromSessionStorage('SetAssemblyCurrentItem');
    if (currentItemsData) {
      this.currentItem = JSON.parse(currentItemsData);
    }
  }

  private getDataFromSessionStorage(key) {
    return sessionStorage.getItem(key);
  }
  private saveDataToSessionStorage(key) {
    if (key == 'SetAssemblyItems') {
      sessionStorage.setItem(key, JSON.stringify(this.setItems));
    }
    else if (key == 'SetAssemblyCurrentItem') {
      sessionStorage.setItem(key, JSON.stringify(this.currentItem));
    }
    else {
      sessionStorage.setItem(key, JSON.stringify(this.otherData));
    }
  }

  addItem(data:any) {
    let item = { data };
    this.setItems.push(item);
    this.saveDataToSessionStorage('SetAssemblyItems');
  }

  removeItem(id: string) {
    let item = this.findItem(id);
    if (item) {
      this.setItems.splice(this.setItems.indexOf(item), 1);
      this.saveDataToSessionStorage('SetAssemblyItems');
    }
  }

  removeAllItems() {
    this.setItems = [];
    this.saveDataToSessionStorage('SetAssemblyItems');
  }
  
  findItem(id: string): any {
    return this.setItems.find(m => m.barCode == id);
  }

  getItems(): any[] {
    return this.setItems;
  }

  isItemExists(id: string): boolean {
    let item = this.findItem(id);
    return item ? true : false;
  }

  getItemCount() {
    return this.setItems.length;
  }

  getItemSetItems(id: string) {
    let item = this.findItem(id);
    if (item) {
      return item.items;
    }
    return [];
  }
  getSetItemBySetId(setId: string,itemId:string) {
    let item = this.findItem(setId);
    if (item) {
      return item.items.find(m => m.itemId == itemId);;
    }
    return null;
  }

  getItemById(id: string) {
    let item = this.findItem(id);
    return item;
  }


  setData(key: string, value: any) {
    this.otherData[key] = value;
    this.saveDataToSessionStorage('appDataReceive');
  }

  getData(key: string) {
    return this.otherData[key];
  }

  //currentItem
  getCurrentItem() {
    return this.currentItem;
  }
  setCurrentItem(currentItem:any) {
    this.currentItem = currentItem;
    this.saveDataToSessionStorage("SetAssemblyCurrentItem");
  }
  removeCurrentItem() {
    this.currentItem = [];
    this.saveDataToSessionStorage("SetAssemblyCurrentItem");
  }

  removeData(key: string) {
    if (this.otherData[key]) {
      delete this.otherData[key];
      this.saveDataToSessionStorage('appDataReceive');
    }
  }

  removeAllData() {
    for (let obj in this.otherData) {
      delete this.otherData[obj];
    }
    this.saveDataToSessionStorage('appDataReceive');
  }
}
