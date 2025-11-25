import { Directive, ElementRef, Input, HostListener, OnInit, Renderer2, Output, EventEmitter } from '@angular/core';
import { KeyTypes, ActionButtons } from '../Helpers/common-enum';
import { HomeService } from '../Services/home.service';
declare var $: any

@Directive({
  selector: 'input'
})
export class InputFocusDirective {

  constructor(private homeService: HomeService, private el: ElementRef) { }

  @HostListener('focus', ['$event'])
  onfocus(event) {
    this.homeService.activeInputControl = this.el.nativeElement;
  }
}

