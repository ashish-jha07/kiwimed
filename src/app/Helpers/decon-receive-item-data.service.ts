import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DeconReceiveItemDataService {

  private DeconReceiveCarts: any[] = [];
  private appData: any = {};

  constructor() {
    let sessionData = this.getDataFromSessionStorage('DeconReceiveCarts');
    if (sessionData) {
      this.DeconReceiveCarts = JSON.parse(sessionData);
    }
    let sessionData1 = this.getDataFromSessionStorage('appDataDeconReceive');
    if (sessionData1) {
      this.appData = JSON.parse(sessionData1);
    }
  }

  private getDataFromSessionStorage(key) {
    return sessionStorage.getItem(key);
  }
  private saveDataToSessionStorage(key) {
    if (key == 'DeconReceiveCarts') {
      sessionStorage.setItem(key, JSON.stringify(this.DeconReceiveCarts));
    }
    else {
      sessionStorage.setItem(key, JSON.stringify(this.appData));
    }
  }

  addCart(id: string, name: string, typeId: string = '') {
    let cart = { id: id, name: name, typeId: typeId, items: [] };
    this.DeconReceiveCarts.push(cart);
    this.saveDataToSessionStorage('DeconReceiveCarts');
  }

  removeCart(id: string) {
    let cart = this.findCart(id);
    if (cart) {
      this.DeconReceiveCarts.splice(this.DeconReceiveCarts.indexOf(cart), 1);
      this.saveDataToSessionStorage('DeconReceiveCarts');
    }
  }
  removeAllCarts() {
    this.DeconReceiveCarts = [];
    this.saveDataToSessionStorage('DeconReceiveCarts');
  }
  addItemToCart(cartId: string, itemDetail: any) {
    console.log(itemDetail);
    let cart = this.findCart(cartId);
    if (cart) {
      cart.items.push(itemDetail);
      this.saveDataToSessionStorage('DeconReceiveCarts');
    }
  }

  addItemsArrayToCart(cartId:string,items:any) {
    let cart = this.findCart(cartId);
    if (cart) {
      cart.items = items;
      this.saveDataToSessionStorage('DeconReceiveCarts');
    }
  }


  findCart(id: string): any {
    return this.DeconReceiveCarts.find(m => m.id == id);
  }

  removeItemFromCart(cartId: string, itemId: string) {
    let cart = this.findCart(cartId);
    if (cart) {
      let item = cart.items.find(m => m.itemId == itemId);
      if (item) {
        cart.items.splice(cart.items.indexOf(item), 1);
        this.saveDataToSessionStorage('DeconReceiveCarts');
      }
    }
  }

  getDeconReceiveCarts(): any[] {
    return this.DeconReceiveCarts;
  }

  isCartExists(id: string): boolean {
    let cart = this.findCart(id);
    return cart ? true : false;
  }

  isItemExists(id: string): boolean {
    let isExist = false;
    this.DeconReceiveCarts.forEach(cart => {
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

  udpateCartItemStatus(cartId, itemId, status) {
    var cart = this.getCartById(cartId);
    if (cart) {

      let item = cart.items.find(m => m.itemId == itemId);
      item.itemStatus = status;
      //let index = cart.items.indexOf(item);
      //cart.items[index] = item;
      //this.udpateCartInDeconReceiveArray(cart);
    }

  }
  udpateCartInDeconReceiveArray(cart) {
    let oldCart = this.DeconReceiveCarts.find(m => m.id == cart.id);
    let index = this.DeconReceiveCarts.indexOf(oldCart);
    cart.items[index] = cart;
  }

  getCartCount() {
    return this.DeconReceiveCarts.length;
  }

  getCartItems(id: string) {
    let cart = this.findCart(id);
    if (cart) {
      return cart.items;
    }
    return [];
  }
  getCartItemById(cartId: string,itemId:string) {
    let cart = this.findCart(cartId);
    if (cart) {
      return cart.items.find(m => m.itemId == itemId);;
    }
    return null;
  }

  getCartById(id: string) {
    let cart = this.findCart(id);
    return cart;
  }


  setData(key: string, value: any) {
    this.appData[key] = value;
    this.saveDataToSessionStorage('appDataDeconReceive');
  }

  getData(key: string) {
    return this.appData[key];
  }

  removeData(key: string) {
    if (this.appData[key]) {
      delete this.appData[key];
      this.saveDataToSessionStorage('appDataDeconReceive');
    }
  }

  removeAllData() {
    for (let obj in this.appData) {
      delete this.appData[obj];
    }
    this.saveDataToSessionStorage('appDataDeconReceive');
  }
}
