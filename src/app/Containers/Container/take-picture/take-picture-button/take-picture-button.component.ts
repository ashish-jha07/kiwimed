import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef, Input } from '@angular/core';
import { Subject, Observable, combineLatest, Subscription} from 'rxjs';
import { WebcamImage, WebcamInitError, WebcamUtil } from 'ngx-webcam';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { TakePictureComponent } from '../take-picture.component';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';

@Component({
  selector: 'app-take-picture-button',
  templateUrl: './take-picture-button.component.html',
  styleUrls: ['./take-picture-button.component.css']
})

export class TakePictureButtonComponent implements OnInit {
  @Input() buttonTitle: string = "Select Picture";
  takePictureSubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  subscription: Subscription;

  constructor(
    private fn: SingltonserviceService,
    private changeDetection: ChangeDetectorRef,
    private modalService: BsModalService,
  ) {
  }
  public ngOnInit(): void {
    
  }


  TakePicture() {
    const _combine = combineLatest(
      this.modalService.onHide

    ).subscribe(() => this.changeDetection.markForCheck());

    this.takePictureSubscription.push(
      this.modalService.onHide.subscribe(() => {
      })
    );

    const initialState = {
      header: "Take Picture",
      itemId: "",
      outputAsBase64: false,
    };
    this.bsModalRefDiscard = this.modalService.show(TakePictureComponent, { initialState, class: 'modal-lg' });
  }

}
