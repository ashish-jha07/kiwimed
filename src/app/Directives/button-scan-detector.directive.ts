import { Directive, ElementRef, Input, HostListener, OnInit, Renderer2, Output, EventEmitter } from '@angular/core';
import { KeyTypes, ActionButtons } from '../Helpers/common-enum';
import { HomeService } from '../Services/home.service';
declare var $: any

@Directive({
  selector: '[buttonScanDetector]'
})
export class ButtonScanDetectorDirective implements OnInit {

  @Output() onScanButtonScan: EventEmitter<string> = new EventEmitter<string>();
  outerBarCode: string = '';
  allButtons: any = [];
  keyUpEvent: any;
  keyPressEvent: any;

  constructor(private homeService: HomeService, private el: ElementRef) { }

  ngOnInit() {
    this.outerBarCode = '';
    this.allButtons = this.homeService.allActionButtons;

    if (!this.keyUpEvent) {
      this.keyUpEvent = this.registerDocumentKeyUpEvent.bind(this);
    }
    if (!this.keyPressEvent) {
      this.keyPressEvent = this.registerDocumentKeyPressEventForActions.bind(this);
    }
  }
  ngAfterViewInit() {
    (<HTMLElement>document.querySelector('body'))
      .addEventListener('keyup', this.keyUpEvent);

    (<HTMLElement>document.querySelector('body'))
      .addEventListener('keypress', this.keyPressEvent);
  }

  ngOnDestroy() {
    (<HTMLElement>document.querySelector('body'))
      .removeEventListener('keyup', this.keyUpEvent);

    (<HTMLElement>document.querySelector('body'))
      .removeEventListener('keypress', this.keyPressEvent);
  }

  registerDocumentKeyPressEventForActions(e) {
    console.log(this.outerBarCode)
    if (e["target"]["tagName"] !== "INPUT") {
      if (e.keyCode == KeyTypes.Enter) {
        if (this.outerBarCode) { // FIRE ACTION OF SCANNED BUTTON ID
          if (this.allButtons.indexOf(this.outerBarCode) > -1) {
            if (this.outerBarCode == ActionButtons.AlertOk) { // TO HIDE ALERT(WARNING/SUCCESS/ERROR)
              this.hideCommonAlertDialogs();
            }
            else {
              if (this.onScanButtonScan) {
                this.onScanButtonScan.emit(this.outerBarCode);
              }
            }
          }
          this.outerBarCode = '';
        }
        else {
          this.hideAlertDialog(); 
        }
      }
      else if (e.keyCode == KeyTypes.Escape) {
        this.outerBarCode = '';
        this.hideAlertDialog(); 
      }
      else {
        this.outerBarCode += e.key;
      }
    }
  }

  hideAlertDialog() {
    // HIDE ALERT DIALOG ON ENTER CLICK
    if ($('.modelfooterbutton').is(':visible')) {
      this.hideCommonAlertDialogs();
    }
  }

  registerDocumentKeyUpEvent(e) {
    if (e.keyCode == KeyTypes.Escape) {
      this.outerBarCode = '';
    }
  }

  hideCommonAlertDialogs() {
    $("#successmessage").modal('hide');
    $("#errormessage").modal('hide');
    $("#warnmessage").modal('hide');
    // this.homeService.setFocusOnFirstInput(this.el)
    this.homeService.setFocusOnActiveControl();
  }

 

}

