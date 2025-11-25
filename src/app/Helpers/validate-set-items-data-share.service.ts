import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ValidateSetItemDataShareService {

  private allSets: any[] = [];
  private currentSetId: any;

  constructor() {

  }

  addSet(setDetails) {
    if (!this.allSets) {
      this.allSets = [];
    }
    this.allSets.push(setDetails);
  }

  setAllSets(allSets) {
    this.allSets = allSets;
  }

  removeSet(id: string) {
    let set = this.findSet(id);
    if (set) {
      this.allSets.splice(this.allSets.indexOf(set), 1);
    }
  }
  removeAllSets() {
    this.allSets = [];
  }

  //addItemToCart(cartId: string, itemDetail: any) {
  //  console.log(itemDetail);
  //  let cart = this.findSet(cartId);
  //  if (cart) {
  //    cart.items.push(itemDetail);
  //    this.saveDataToSessionStorage('dispatchCarts');
  //  }
  //}

  findSet(id: string): any {
    return this.allSets.find(m => m.id == id);
  }

  //removeItemFromCart(cartId: string, itemId: string) {
  //  let cart = this.findSet(cartId);
  //  if (cart) {
  //    let item = cart.items.find(m => m.itemId == itemId);
  //    if (item) {
  //      cart.items.splice(cart.items.indexOf(item), 1);
  //      this.saveDataToSessionStorage('dispatchCarts');
  //    }
  //  }
  //}

  //getDispatchCarts(): any[] {
  //  return this.dispatchCarts;
  //}

  //isCartExists(id: string): boolean {
  //  let cart = this.findSet(id);
  //  return cart ? true : false;
  //}

  //isItemExists(id: string): boolean {
  //  let isExist = false;
  //  this.dispatchCarts.forEach(cart => {
  //    if (!isExist) {
  //      let item = cart.items.find(m => m.itemId == id);
  //      if (item) {
  //        isExist = true;
  //      }
  //    }
  //  })
  //  return isExist;
  //}

  //isItemExistsInCart(cartId: string, id: string): boolean {
  //  let isExist = false;

  //  let cart = this.findSet(cartId);
  //  if (cart) {
  //    let item = cart.items.find(m => m.itemId == id);
  //    if (item) {
  //      isExist = true;
  //    }
  //  }
  //  return isExist;
  //}

  //getCartCount() {
  //  return this.dispatchCarts.length;
  //}

  //getCartItems(id: string) {
  //  let cart = this.findSet(id);
  //  if (cart) {
  //    return cart.items;
  //  }
  //  return [];
  //}

  getSetById(id: string) {
    let set = this.findSet(id);
    return set;
  }
  getAllSet() {
    return this.allSets;
  }
  // MAKE IMAGE URL PROPERTY EMPTY BEFORE POSTING DATA ON API
  getAllSetAndRemoveImageContent() {
    this.allSets.forEach(item => {
      item.imageURL = '';
      item.setItems.forEach(i => {
        i.imageURL = '';
      })

    })
    return this.allSets;
  }

}
