import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import {  NgControl } from '@angular/forms';

@Directive({
  selector: '[numbersOnly]'
})
export class NumberOnlyDirective {
  @Input('numbersOnly') range: string;
  constructor(private _el: ElementRef, private control : NgControl) { }
  @HostListener('input', ['$event']) onInputChange(event) {
    let value = this.range;

    const initalValue = this._el.nativeElement.value;
    this._el.nativeElement.value = initalValue.replace(/[^0-9,.]*/g, '');
    if ( initalValue !== this._el.nativeElement.value) {
      event.stopPropagation();
      if(value!=undefined){
        if(parseFloat(this._el.nativeElement.value)> parseFloat(value)){
          // this._el.nativeElement.value='';
         

          this.control.control.setErrors({maxLength:true})
          event.stopPropagation()
        }
      }
    }
    else{
      if(parseFloat(initalValue)> parseFloat(value)){
        // this._el.nativeElement.value='';

        this.control.control.setErrors({maxLength:true})
        

        event.stopPropagation()
      }
    }
  }
}
