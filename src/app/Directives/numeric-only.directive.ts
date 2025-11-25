import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
    selector: '[numericOnly]'
  })


export class NumericOnlyDirective {

    @Input('numericOnly') range: string;
    constructor(private _el: ElementRef) { }
    @HostListener('input', ['$event']) onInputChange(event) {
  debugger;
      let value = this.range;
      // let splitValue :any[] =[];
      // if(value){
      //    splitValue = value.split("-");
  
      // }
      const initalValue = this._el.nativeElement.value;
      if(!isNaN(initalValue)){
        this._el.nativeElement.value = initalValue.replace(/[^0-9]*/g, '');
      if ( initalValue !== this._el.nativeElement.value) {
        event.stopPropagation();
        if(value!=undefined){
          if(parseFloat(this._el.nativeElement.value)> parseFloat(value)){
            this._el.nativeElement.value='';
            event.stopPropagation()
          }
        }
      }
      else{
        if(parseFloat(initalValue)> parseFloat(value)){
          this._el.nativeElement.value='';
          event.stopPropagation()
        }
      }
      }
      else{
        this._el.nativeElement.value='';
        event.stopPropagation()
      }
      
    }
}

