import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ORreceiveItemDataService {

  private ORreceiveCarts: any[] = [];
  private appData: any = {};

  constructor() {
    let sessionData = this.getDataFromSessionStorage('ORreceiveCarts');
    if (sessionData) {
      this.ORreceiveCarts = JSON.parse(sessionData);
    }
    let sessionData1 = this.getDataFromSessionStorage('appDataORreceive');
    if (sessionData1) {
      this.appData = JSON.parse(sessionData1);
    }
  }

  private getDataFromSessionStorage(key) {
    return sessionStorage.getItem(key);
  }
  private saveDataToSessionStorage(key) {
    if (key == 'ORreceiveCarts') {
      sessionStorage.setItem(key, JSON.stringify(this.ORreceiveCarts));
    }
    else {
      sessionStorage.setItem(key, JSON.stringify(this.appData));
    }
  }

  addCart(id: string, name: string, typeId: string = '') {
    let cart = { id: id, name: name, typeId: typeId, items: [] };
    this.ORreceiveCarts.push(cart);
    this.saveDataToSessionStorage('ORreceiveCarts');
  }

  removeCart(id: string) {
    let cart = this.findCart(id);
    if (cart) {
      this.ORreceiveCarts.splice(this.ORreceiveCarts.indexOf(cart), 1);
      this.saveDataToSessionStorage('ORreceiveCarts');
    }
  }
  removeAllCarts() {
    this.ORreceiveCarts = [];
    this.saveDataToSessionStorage('ORreceiveCarts');
  }
  addItemToCart(cartId: string, itemDetail: any) {
    console.log(itemDetail);
    let cart = this.findCart(cartId);
    if (cart) {
      cart.items.push(itemDetail);
      this.saveDataToSessionStorage('ORreceiveCarts');
    }
  }

  addItemsArrayToCart(cartId:string,items:any) {
    let cart = this.findCart(cartId);
    if (cart) {
      cart.items = items;
      this.saveDataToSessionStorage('ORreceiveCarts');
    }
  }


  findCart(id: string): any {
    return this.ORreceiveCarts.find(m => m.id == id);
  }

  removeItemFromCart(cartId: string, itemId: string) {
    let cart = this.findCart(cartId);
    if (cart) {
      let item = cart.items.find(m => m.itemId == itemId);
      if (item) {
        cart.items.splice(cart.items.indexOf(item), 1);
        this.saveDataToSessionStorage('ORreceiveCarts');
      }
    }
  }

  getORreceiveCarts(): any[] {
    return this.ORreceiveCarts;
  }

  isCartExists(id: string): boolean {
    let cart = this.findCart(id);
    return cart ? true : false;
  }

  isItemExists(id: string): boolean {
    let isExist = false;
    this.ORreceiveCarts.forEach(cart => {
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
      //this.udpateCartInORreceiveArray(cart);
    }

  }
  updateCartSetItemValidateStatus(cartId, itemId, status) {
    var cart = this.getCartById(cartId);
    if (cart) {

      let item = cart.items.find(m => m.itemId == itemId);
      item.itemValidateStatus = status;
    }

  }
  udpateCartInORreceiveArray(cart) {
    let oldCart = this.ORreceiveCarts.find(m => m.id == cart.id);
    let index = this.ORreceiveCarts.indexOf(oldCart);
    cart.items[index] = cart;
  }

  getCartCount() {
    return this.ORreceiveCarts.length;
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
    this.saveDataToSessionStorage('appDataORreceive');
  }

  getData(key: string) {
    return this.appData[key];
  }

  removeData(key: string) {
    if (this.appData[key]) {
      delete this.appData[key];
      this.saveDataToSessionStorage('appDataORreceive');
    }
  }

  removeAllData() {
    for (let obj in this.appData) {
      delete this.appData[obj];
    }
    this.saveDataToSessionStorage('appDataORreceive');
  }
}
