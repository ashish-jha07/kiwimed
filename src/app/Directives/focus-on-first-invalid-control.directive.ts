import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[focusOnFirstInvalidControl]'
})
export class FocusOnFirstInvalidControlDirective {

  constructor(private el: ElementRef) { }


  @HostListener('submit', ['$event'])
  onFormSubmit() {
    debugger
    const invalidElements = this.el.nativeElement.querySelectorAll('.ng-invalid');
    if (invalidElements.length > 0) {
      invalidElements[0].focus();
      invalidElements[0].scrollTop =0;
    }
  }

}
