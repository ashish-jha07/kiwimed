import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DistributionDataShareService {

  private distributionCarts: any[] = [];
  private appData: any = {};

  constructor() {
    let sessionData = this.getDataFromSessionStorage('distributionCarts');
    if (sessionData) {
      this.distributionCarts = JSON.parse(sessionData);
    }
    let sessionData1 = this.getDataFromSessionStorage('appDataDistribution');
    if (sessionData1) {
      this.appData = JSON.parse(sessionData1);
    }
  }

  private getDataFromSessionStorage(key) {
    return sessionStorage.getItem(key);
  }
  private saveDataToSessionStorage(key) {
    if (key == 'distributionCarts') {
      sessionStorage.setItem(key, JSON.stringify(this.distributionCarts));
    }
    else {
      sessionStorage.setItem(key, JSON.stringify(this.appData));
    }
  }

  addCart(id: string, name: string, typeId: string = '') {
    let cart = { id: id, name: name, typeId: typeId, items: [] };
    this.distributionCarts.push(cart);
    this.saveDataToSessionStorage('distributionCarts');
  }

  removeCart(id: string) {
    let cart = this.findCart(id);
    if (cart) {
      this.distributionCarts.splice(this.distributionCarts.indexOf(cart), 1);
      this.saveDataToSessionStorage('distributionCarts');
    }
  }
  removeAllCarts() {
    this.distributionCarts = [];
    this.saveDataToSessionStorage('distributionCarts');
  }
  addItemToCart(cartId: string, itemDetail: any) {
    console.log(itemDetail);
    let cart = this.findCart(cartId);
    if (cart) {
      cart.items.push(itemDetail);
      this.saveDataToSessionStorage('distributionCarts');
    }
  }

  findCart(id: string): any {
    return this.distributionCarts.find(m => m.id == id);
  }

  removeItemFromCart(cartId: string, itemId: string) {
    let cart = this.findCart(cartId);
    if (cart) {
      let item = cart.items.find(m => m.itemId == itemId);
      if (item) {
        cart.items.splice(cart.items.indexOf(item), 1);
        this.saveDataToSessionStorage('distributionCarts');
      }
    }
  }

  getdistributionCarts(): any[] {
    return this.distributionCarts;
  }

  isCartExists(id: string): boolean {
    let cart = this.findCart(id);
    return cart ? true : false;
  }

  isItemExists(id: string): boolean {
    let isExist = false;
    this.distributionCarts.forEach(cart => {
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
    return this.distributionCarts.length;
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
    this.appData[key] = value;
    this.saveDataToSessionStorage('appDataDistribution');
  }

  getData(key: string) {
    return this.appData[key];
  }

  removeData(key: string) {
    if (this.appData[key]) {
      delete this.appData[key];
      this.saveDataToSessionStorage('appDataDistribution');
    }
  }

  removeAllData() {
    for (let obj in this.appData) {
      delete this.appData[obj];
    }
    this.saveDataToSessionStorage('appDataDistribution');
  }
}
