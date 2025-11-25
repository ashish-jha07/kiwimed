import { Directive, ElementRef, Input, HostListener } from '@angular/core';

@Directive({
  selector: '[maxValue]'
})
export class MaxValueDirective {

  constructor(private el: ElementRef) { }
  @Input('maxValue') maxValue: string;
  @HostListener('input', ['$event']) onInputChange(event) {
    
    const value = this.el.nativeElement.value;

    if (value>this.maxValue) {
      event.stopPropagation();
      // this.el.nativeElement.value = '';
    }
    console.log(this.maxValue);
  }

}
