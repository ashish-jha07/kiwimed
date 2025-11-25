import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
declare var $: any

@Injectable({
  providedIn: 'root'
})
export class CommonAlertService {

  constructor() { }

  ShowSuccessAlert(message) {
    console.log($);
    $("#successtext").html("").html(message);
    $("#successmessage").modal('show');
  }
  ShowErrorAlert(message) {
    console.log($);
    $("#errortext").html("").html(message);
    $("#errormessage").modal('show');
  }
  ShowWarningAlert(message) {

    $("#warningtext").html("").html(message);
    $("#warnmessage").modal('show');
  }



  IncidentWarning(message) {
    console.log($);
    $("#errortext1").html("").html(message);
    $("#IncidentWarning").modal('show');
  }

  PageLeaveConfirmation(message?: string) {
    return window.confirm(message || 'Are you sure you want to leave this page?');
  };



}
