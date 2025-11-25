import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { combineLatest, Subscription, Subject,  } from 'rxjs';
import { BsModalRef } from 'ngx-bootstrap';
import { ConfirmationDialogButtons } from '../../../Models/confirmation-dialog-buttons';
@Component({
  selector: 'app-common-confirmation-on-leave',
  templateUrl: './common-confirmation-on-leave.component.html',
  styleUrls: ['./common-confirmation-on-leave.component.css']
})
export class CommonConfirmationOnLeaveComponent implements OnInit {
  message:string='Are you sure you want to leave this page?';
  subject: Subject<boolean>;
  @Output() onActionClick: EventEmitter<any> = new EventEmitter();
  buttons: any = new Array<ConfirmationDialogButtons>();
  constructor(public bsModalRef: BsModalRef) { }
  ngOnInit() {
    if (!this.buttons || this.buttons.length==0) {
      this.addDefaultButtons();
    }
  }
  addDefaultButtons() {
    this.buttons = [];
    let yesButton = new ConfirmationDialogButtons();
    yesButton.Text = "Yes";
    yesButton.Value = true;
    yesButton.ReturnValue = 1;
    yesButton.CssClass = "btn btn-warning";
    this.buttons.push(yesButton);

    let noButton = new ConfirmationDialogButtons();
    noButton.Text = "No";
    noButton.Value = false;
    noButton.ReturnValue = 0;
    noButton.CssClass = "btn btn-default";
    this.buttons.push(noButton);
  }

  addSaveButton() {
    this.buttons = [];
    let leaveWithSaveButton = new ConfirmationDialogButtons();
    leaveWithSaveButton.Text = "Leave & Save Data";
    leaveWithSaveButton.Value = true;
    leaveWithSaveButton.ReturnValue = 1;
    leaveWithSaveButton.CssClass = "btn btn-primary";
    this.buttons.push(leaveWithSaveButton);

    let leaveWithOutSaveButton = new ConfirmationDialogButtons();
    leaveWithOutSaveButton.Text = "Leave Without Save";
    leaveWithOutSaveButton.Value = true;
    leaveWithOutSaveButton.ReturnValue = 2;
    leaveWithOutSaveButton.CssClass = "btn btn-warning";
    this.buttons.push(leaveWithOutSaveButton);

    let noButton = new ConfirmationDialogButtons();
    noButton.Text = "Cancel";
    noButton.Value = false;
    noButton.ReturnValue = 0;
    noButton.CssClass = "btn btn-default";
    this.buttons.push(noButton);

  }

  //addButton(): Array<ConfirmationDialogButtons> {

  //  let buttons = new Array<ConfirmationDialogButtons>();
  //  let leaveWithSaveButton = new ConfirmationDialogButtons();
  //  leaveWithSaveButton.Text = "Leave & Save Data";
  //  leaveWithSaveButton.Value = true;
  //  leaveWithSaveButton.ReturnValue = 1;
  //  leaveWithSaveButton.CssClass = "btn btn-primary";
  //  buttons.push(leaveWithSaveButton);

  //  let leaveWithOutSaveButton = new ConfirmationDialogButtons();
  //  leaveWithOutSaveButton.Text = "Leave Without Save";
  //  leaveWithOutSaveButton.Value = true;
  //  leaveWithOutSaveButton.ReturnValue = 2;
  //  leaveWithOutSaveButton.CssClass = "btn btn-warning";
  //  buttons.push(leaveWithOutSaveButton);

  //  let noButton = new ConfirmationDialogButtons();
  //  noButton.Text = "Cancel";
  //  noButton.Value = false;
  //  noButton.ReturnValue = 0;
  //  noButton.CssClass = "btn btn-default";
  //  buttons.push(noButton);

  //  return buttons;
  //}

  onButtonClick(button: ConfirmationDialogButtons) {
    this.onActionClick.emit(button.ReturnValue);
    this.bsModalRef.hide();
    this.subject.next(button.Value);
    this.subject.complete();
  }

 
}
