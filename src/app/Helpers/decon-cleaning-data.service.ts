import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DeconCleaningDataService {

  private setItems: any[] = [];
  private sinkItem: any = {};
  private currentItem: any = {};
  private otherData: any = {};

  constructor() {
    debugger;
    let sessionData = this.getDataFromSessionStorage('CleaningItems');
    if (sessionData) {
      this.setItems = JSON.parse(sessionData);
    }
    let currentItemsData = this.getDataFromSessionStorage('CleaningCurrentItem');
    if (currentItemsData) {
      this.currentItem = JSON.parse(currentItemsData);
    }
    let cleaningSinkItem = this.getDataFromSessionStorage('CleaningSinkItem');
    if (cleaningSinkItem) {
      this.sinkItem = JSON.parse(cleaningSinkItem);
    }
    
  }

  private getDataFromSessionStorage(key) {
    return sessionStorage.getItem(key);
  }
  private saveDataToSessionStorage(key) {
    //if (key == 'CleaningItems') {
    //  sessionStorage.setItem(key, JSON.stringify(this.setItems));
    //}
    //else if (key == 'CleaningCurrentItem') {
    //  sessionStorage.setItem(key, JSON.stringify(this.currentItem));
    //}
    //else if (key == 'CleaningSinkItem') {
    //  sessionStorage.setItem(key, JSON.stringify(this.sinkItem));
    //}
    //else {
    //  sessionStorage.setItem(key, JSON.stringify(this.otherData));
    //}
  }

  addItem(data:any) {
    let item = { data };
    this.setItems.push(item);
    this.saveDataToSessionStorage('CleaningItems');
  }

  removeItem(id: string) {
    let item = this.findItem(id);
    if (item) {
      this.setItems.splice(this.setItems.indexOf(item), 1);
      this.saveDataToSessionStorage('CleaningItems');
    }
  }

  removeAllItems() {
    this.setItems = [];
    this.saveDataToSessionStorage('CleaningItems');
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
    this.saveDataToSessionStorage("CleaningCurrentItem");
  }
  removeCurrentItem() {
    this.currentItem = [];
    this.saveDataToSessionStorage("CleaningCurrentItem");
  }

  //SinkItem
  getSinkItem() {
    return this.sinkItem;
  }
  setSinkItem(sinkItem: any) {
    this.sinkItem = sinkItem;
    this.saveDataToSessionStorage("CleaningSinkItem");
  }
  removeSinkItem() {
    this.sinkItem = [];
    this.saveDataToSessionStorage("CleaningSinkItem");
  }

  removeData(key: string) {
    if (this.otherData[key]) {
      delete this.otherData[key];
      this.saveDataToSessionStorage('appDataReceive');
    }
  }

  removeAllOtherData() {
    for (let obj in this.otherData) {
      delete this.otherData[obj];
    }
    this.saveDataToSessionStorage('appDataReceive');
  }
  removeAllData() {
    this.removeCurrentItem();
    this.removeSinkItem();
    this.removeAllOtherData();
  }
}
