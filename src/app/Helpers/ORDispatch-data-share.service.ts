import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ORDispatchDataShareService {

  private ORdispatchCarts: any[] = [];
  private appData: any = {};

  constructor() {
    //let sessionData = this.getDataFromSessionStorage('ORdispatchCarts');
    //if (sessionData) {
    //  this.ORdispatchCarts = JSON.parse(sessionData);
    //}
    //let sessionData1 = this.getDataFromSessionStorage('appDataORdispatch');
    //if (sessionData1) {
    //  this.appData = JSON.parse(sessionData1);
    //}
    //else {
    //  this.appData = [];
    //}
  }

  private getDataFromSessionStorage(key) {
    return sessionStorage.getItem(key);
  }
  private saveDataToSessionStorage(key) {
    if (key == 'ORdispatchCarts') {
      sessionStorage.setItem(key, JSON.stringify(this.ORdispatchCarts));
    }
    else {
      sessionStorage.setItem(key, JSON.stringify(this.appData));
    }
  }

  addCart(id: string, name: string, typeId: string = '') {
    let cart = { id: id, name: name, typeId: typeId, items: [] };
    this.ORdispatchCarts.push(cart);
    this.saveDataToSessionStorage('ORdispatchCarts');
  }

  removeCart(id: string) {
    let cart = this.findCart(id);
    if (cart) {
      this.ORdispatchCarts.splice(this.ORdispatchCarts.indexOf(cart), 1);
      this.saveDataToSessionStorage('ORdispatchCarts');
    }
  }
  removeAllCarts() {
    this.ORdispatchCarts = [];
    this.saveDataToSessionStorage('ORdispatchCarts');
  }
  addItemToCart(cartId: string, itemDetail: any) {
    console.log(itemDetail);
    let cart = this.findCart(cartId);
    if (cart) {
      cart.items.push(itemDetail);
      this.saveDataToSessionStorage('ORdispatchCarts');
    }
  }

  findCart(id: string): any {
    return this.ORdispatchCarts.find(m => m.id == id);
  }

  removeItemFromCart(cartId: string, itemId: string) {
    let cart = this.findCart(cartId);
    if (cart) {
      let item = cart.items.find(m => m.itemId == itemId);
      if (item) {
        cart.items.splice(cart.items.indexOf(item), 1);
        this.saveDataToSessionStorage('ORdispatchCarts');
      }
    }
  }

  getORdispatchCarts(): any[] {
    return this.ORdispatchCarts;
  }

  isCartExists(id: string): boolean {
    let cart = this.findCart(id);
    return cart ? true : false;
  }

  isItemExists(id: string): boolean {
    let isExist = false;
    this.ORdispatchCarts.forEach(cart => {
      if (!isExist) {
        let item = cart.items.find(m => m.itemId == id);
        if (item) {
          isExist = true;
        }
      }
    })
    return isExist;
  }

  isItemExistsInCart(cartId: string, id: string): boolean {
    let isExist = false;

    let cart = this.findCart(cartId);
    if (cart) {
      let item = cart.items.find(m => m.itemId == id);
      if (item) {
        isExist = true;
      }
    }
    return isExist;
  }

  getCartCount() {
    return this.ORdispatchCarts.length;
  }

  getCartItems(id: string) {
    let cart = this.findCart(id);
    if (cart) {
      return cart.items;
    }
    return [];
  }

  getCartById(id: string) {
    let cart = this.findCart(id);
    return cart;
  }


  setData(key: string, value: any) {
    if (!this.appData) {
      this.appData = {};
    }
    this.appData[key] = value;
    this.saveDataToSessionStorage('appDataORdispatch');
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
      this.saveDataToSessionStorage('appDataORdispatch');
    }
  }

  removeAllData() {
    for (let obj in this.appData) {
      delete this.appData[obj];
    }
    this.saveDataToSessionStorage('appDataORdispatch');
  }

  // POST COUNT
  updateCartSetItemValidateStatus(cartId, itemId, status) {
    var cart = this.getCartById(cartId);
    if (cart) {

      let item = cart.items.find(m => m.itemId == itemId);
      item.itemValidateStatus = status;
    }

  }

  
}
