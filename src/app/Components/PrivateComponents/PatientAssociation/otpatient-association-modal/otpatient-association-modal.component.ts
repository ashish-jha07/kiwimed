import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap';
import { Router } from '@angular/router';

@Component({
  selector: 'app-otpatient-association-modal',
  templateUrl: './otpatient-association-modal.component.html',
  styleUrls: ['./otpatient-association-modal.component.css']
})
export class OTPatientAssociationModalComponent implements OnInit {

  constructor(private bsmodalRef: BsModalRef, private router: Router) { }
  AssociationList;
  ngOnInit() {
  }
  Cancel(){
    this.bsmodalRef.hide();
  }

  DispatchItems()
  {
    this.bsmodalRef.hide();
    this.router.navigateByUrl("/private/OT-cart-scan");
}
}
