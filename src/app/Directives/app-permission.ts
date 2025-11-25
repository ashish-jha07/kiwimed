import { Directive, OnInit, Input, TemplateRef, ViewContainerRef, HostBinding, HostListener, ElementRef, Renderer } from '@angular/core';


@Directive({
          selector: '[appIfPermission],[appIfDeletePermission],[appIfEditPermission]'
})

export class PermissionIfDirective implements OnInit {
          UserPermision: any;
          private claimValue: any;

          constructor(
            
                    private templateRef: TemplateRef<any>,
                    private viewContainer: ViewContainerRef
          ) {
                    this.UserPermision = JSON.parse( window.sessionStorage.getItem("_UP")); // this.sessionService.GetSession('_UC');
                    // this.sessionService.GetSession('_UC');

          }

          @Input() set appIfPermission(condition: Array<any>) {
                    this.claimValue = condition;
                    this.viewContainer.clear();
                    Array.isArray(condition) ?
                              this.claimValue = condition.join('#') : null;
                    const v = this.UserPermision.hasOwnProperty(this.claimValue) ? this.UserPermision[this.claimValue] : null;
                    if (v != null && (v.contextId.toLowerCase() === 'a' || v.contextId.toLowerCase() === 'e' || v.contextId.toLowerCase() === 'r')) {
                              this.viewContainer.createEmbeddedView(this.templateRef);
                    } else {
                              this.viewContainer.clear();
                    }
          }
          @Input() set appIfEditPermission(condition: Array<any>) {
                    this.claimValue = condition;
                    this.viewContainer.clear();
                    Array.isArray(condition) ?
                              this.claimValue = condition.join('#') : null;
                    const v = this.UserPermision.hasOwnProperty(this.claimValue) ? this.UserPermision[this.claimValue] : null;
                    if (v != null && (v.contextId.toLowerCase() === 'a' || v.contextId.toLowerCase() === 'e' )) {
                              this.viewContainer.createEmbeddedView(this.templateRef);
                    } else {
                              this.viewContainer.clear();
                    }
          }
          @Input() set appIfDeletePermission(condition: Array<any>) {
                    this.claimValue = condition;
                    this.viewContainer.clear();
                    Array.isArray(condition) ?
                              this.claimValue = condition.join('#') : null;
                    const v = this.UserPermision.hasOwnProperty(this.claimValue) ? this.UserPermision[this.claimValue] : null;
                    if (v && v.contextId.toLowerCase() === 'a') {
                              this.viewContainer.createEmbeddedView(this.templateRef);
                    } else {
                              this.viewContainer.clear();
                    }
          }

          ngOnInit() {
          }
}
@Directive({
          // tslint:disable-next-line:directive-selector
          selector: '[permission]'
})
export class PermisionDirective implements OnInit {
          @HostBinding('attr.readonly') ReadOnly: any;
          @Input() permission: string;
          @Input() contextId: string;
          UserPermision;
          private icon: any = undefined;
          private iconMouse = false;
          constructor(
                    private el: ElementRef
          ) {
            this.UserPermision = JSON.parse( window.sessionStorage.getItem("_UP")); // this.sessionService.GetSession('_UC');
          }
          ngOnInit() {

                    let key = this.permission;
                    this.contextId !== '' && this.contextId !== undefined ? key += '#' + this.contextId : null;
                    const v = this.UserPermision.hasOwnProperty(key) ? this.UserPermision[key] : null;
                    if (v == null) {
                              this.ReadOnly = true;
                    } else if (v != null && v.editViewNothing.toLowerCase() !== 'e') {
                              this.ReadOnly = true;
                    } else {
                              this.ReadOnly = undefined;
                    }

          }
          @HostListener('mouseover') OnMouseOver(event) {
                    if (this.ReadOnly === true ) {
                              const self = this;
                              setTimeout(() => {
                                        this.icon = document.createElement('i');
                                        this.icon.className = 'icon-clipboard4 btn_clipboard';
                                        this.icon.style.position = 'absolute';
                                        this.icon.style.left = `${this.el.nativeElement.clientWidth - 10}px`;
                                        this.icon.style.top = '6px';
                                        this.icon.style.cursor = 'pointer';
                                        this.el.nativeElement.parentElement.append(this.icon);
                                        this.icon.onclick = () => {
                                                  const el = document.createElement('textarea');
                                                  el.value = self.el.nativeElement.value;
                                                  el.setAttribute('readonly', '');
                                                  el.style.position = 'absolute';
                                                  el.style.left = '-9999px';
                                                  document.body.appendChild(el);
                                                  el.select();
                                                  document.execCommand('copy');
                                                  document.body.removeChild(el);
                                        };
                                        this.icon.onmouseover = () => {
                                                  self.iconMouse = true;
                                        };
                                        this.icon.onmouseout = () => {
                                                  self.iconMouse = false;
                                        };
                              }, 100);
                    }
          }
          @HostListener('mouseout', ['$event']) OnMouseOut(event) {
                    if (this.icon !== undefined) {
                              setTimeout(() => {
                                        const interval = setInterval(() => {
                                                  if (!this.iconMouse && this.icon !== undefined) {
                                                            clearInterval(interval);
                                                            this.icon.remove();
                                                            this.icon = undefined;
                                                  }
                                        }, 500);
                              }, 100);
                    }
          }
          @HostListener('keydown', ['$event']) OnKeyDown(event) {
                    let read = true;
                    if (this.ReadOnly) {
                              read = false;
                    }
                    return read;
          }
          @HostListener('mousedown', ['$event']) OnMaouseDown(event) {
                    let read = true;
                    if (this.ReadOnly) {
                              event.stopPropagation();
                              event.preventDefault();
                              read = false;
                    }
                    return read;
          }
          @HostListener('click', ['$event']) OnClick(event) {
                    let read = true;
                    if (this.ReadOnly) {
                              event.stopPropagation();
                              event.preventDefault();
                              read = false;
                    }
                    return read;
          }
          @HostListener('mouseup', ['$event']) OnMaouseUp(event) {
                    let read = true;
                    if (this.ReadOnly) {
                              event.stopPropagation();
                              event.preventDefault();
                              read = false;
                    }
                    return read;
          }
          @HostListener('focus', ['$event']) OnFocuseIn(event) {
                    let read = true;
                    if (this.ReadOnly) {
                              event.currentTarget.blur();
                              read = false;
                    }
                    return read;
          }
}
