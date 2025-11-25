import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DataShareService {

  private dispatchCarts: any[] = [];
  private appData: any = {};

  constructor() {
    let sessionData = this.getDataFromSessionStorage('dispatchCarts');
    if (sessionData) {
      this.dispatchCarts = JSON.parse(sessionData);
    }
    let sessionData1 = this.getDataFromSessionStorage('appDataDispatch');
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
    if (key == 'dispatchCarts') {
      sessionStorage.setItem(key, JSON.stringify(this.dispatchCarts));
    }
    else {
      sessionStorage.setItem(key, JSON.stringify(this.appData));
    }
  }

  addCart(id: string, name: string, typeId: string = '') {
    let cart = { id: id, name: name, typeId: typeId, items: [] };
    this.dispatchCarts.push(cart);
    this.saveDataToSessionStorage('dispatchCarts');
  }

  removeCart(id: string) {
    let cart = this.findCart(id);
    if (cart) {
      this.dispatchCarts.splice(this.dispatchCarts.indexOf(cart), 1);
      this.saveDataToSessionStorage('dispatchCarts');
    }
  }
  removeAllCarts() {
    this.dispatchCarts = [];
    this.saveDataToSessionStorage('dispatchCarts');
  }
  addItemToCart(cartId: string, itemDetail: any) {
    console.log(itemDetail);
    let cart = this.findCart(cartId);
    if (cart) {
      cart.items.push(itemDetail);
      this.saveDataToSessionStorage('dispatchCarts');
    }
  }

  findCart(id: string): any {
    return this.dispatchCarts.find(m => m.id == id);
  }

  removeItemFromCart(cartId: string, itemId: string) {
    let cart = this.findCart(cartId);
    if (cart) {
      let item = cart.items.find(m => m.itemId == itemId);
      if (item) {
        cart.items.splice(cart.items.indexOf(item), 1);
        this.saveDataToSessionStorage('dispatchCarts');
      }
    }
  }

  getDispatchCarts(): any[] {
    return this.dispatchCarts;
  }

  isCartExists(id: string): boolean {
    let cart = this.findCart(id);
    return cart ? true : false;
  }

  isItemExists(id: string): boolean {
    let isExist = false;
    this.dispatchCarts.forEach(cart => {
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
    return this.dispatchCarts.length;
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
    this.saveDataToSessionStorage('appDataDispatch');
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
      this.saveDataToSessionStorage('appDataDispatch');
    }
  }

  removeAllData() {
    for (let obj in this.appData) {
      delete this.appData[obj];
    }
    this.saveDataToSessionStorage('appDataDispatch');
  }
}
