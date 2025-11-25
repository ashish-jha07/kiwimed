import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { WebcamImage, WebcamInitError, WebcamUtil } from 'ngx-webcam';
import { SingltonserviceService } from '../../../Services/singltonservice.service';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { BsModalRef } from 'ngx-bootstrap';
import { ActionButtons } from '../../../Helpers/common-enum';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-take-picture',
  templateUrl: './take-picture.component.html',
  styleUrls: ['./take-picture.component.css']
})
export class TakePictureComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  header: string = "";
  itemId: string;
  allowedExtentions = ['jpg', 'png','jpeg'];
  isImage: boolean = false;
  outputAsBase64: boolean = true;
  errorMessage = "";
  Files: any[] = [];

  // toggle webcam on/off
  public showWebcam = true;
  public allowCameraSwitch = true;
  public multipleWebcamsAvailable = false;
  public deviceId: string;
  public videoOptions: MediaTrackConstraints = {
    // width: {ideal: 1024},
    // height: {ideal: 576}
  };
  public errors: WebcamInitError[] = [];

  // latest snapshot
  public webcamImage: WebcamImage = null;

  // webcam snapshot trigger
  private trigger: Subject<void> = new Subject<void>();
  // switch to next / previous / specific webcam; true/false: forward/backwards, string: deviceId
  private nextWebcam: Subject<boolean | string> = new Subject<boolean | string>();

  constructor(
    private fn: SingltonserviceService,
    private alertservice: CommonAlertService,
    private bsmodal: BsModalRef,
  ) {
  }
  public ngOnInit(): void {
     //if(!this.allowedExtentions)
     //{
     //  this.allowedExtentions=['.jpg','.png']
     //}

    WebcamUtil.getAvailableVideoInputs()
      .then((mediaDevices: MediaDeviceInfo[]) => {
        this.multipleWebcamsAvailable = mediaDevices && mediaDevices.length > 1;
      });
  }

  public triggerSnapshot(): void {
    this.trigger.next();
  }

  public toggleWebcam(): void {
    this.showWebcam = !this.showWebcam;
  }

  public handleInitError(error: WebcamInitError): void {
    this.errors.push(error);
  }

  public showNextWebcam(directionOrDeviceId: boolean | string): void {
    // true => move forward through devices
    // false => move backwards through devices
    // string => move to device with given deviceId
    this.nextWebcam.next(directionOrDeviceId);
  }

  public handleImage(webcamImage: WebcamImage): void {
    //debugger;
    //console.info('received webcam image', webcamImage);
    this.webcamImage = webcamImage;
  }

  public cameraWasSwitched(deviceId: string): void {
    //console.log('active device: ' + deviceId);
    this.deviceId = deviceId;
  }

  public get triggerObservable(): Observable<void> {
    return this.trigger.asObservable();
  }

  public get nextWebcamObservable(): Observable<boolean | string> {
    return this.nextWebcam.asObservable();
  }
  public async SaveImage() {
    //this.OpenImageInBrowser(this.webcamImage.imageAsBase64);
    const blob = new Blob([this.webcamImage.imageAsBase64], { type: '"image/png"' });
    var file = this.dataURLtoFile(this.webcamImage.imageAsDataUrl, this.fn.Guid() + '.png');

    let reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      file["imgUrl"] = reader.result.toString(); // add img url
      this.ResponseBack(file);
    };
  }

  public ResponseBack(file) {
    let reader = new FileReader();
    if (this.outputAsBase64) { // return base64 of Image
      reader.readAsDataURL(file);
      reader.onload = () => {
        //this.OpenImageInBrowser(reader.result.split(',')[1]);
        this.fn.UpdateItemClickedImage(this.itemId, (<string>reader.result).split(',')[1]);
      };
    }
    else {
      this.fn.UpdateItemClickedImage(this.itemId, file);
    }
    this.Cancel();
  }

  async addImageURL(file) {
    var reader = new FileReader();
    reader.onloadend = () => {
      file.imgUrl = reader.result.toString();
    }
    reader.readAsDataURL(file);
    return file;
  }


  urlToFile(url, filename, mimeType) {
    return (fetch(url)
      .then(function (res) { return res.arrayBuffer(); })
      .then(function (buf) { return new File([buf], filename, { type: mimeType }); })
    );
  }

  dataURLtoFile(dataurl, filename) {
    var arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
      bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  }

  OnFileSelect() {
   
    this.Files = [];
    var files: FileList = this.file.nativeElement.files;
    if (files != null && files.length > 0) {
      for (var i = 0; i < files.length; i++) {
        // if (files[i].type == 'image/png' || files[i].type == 'image/jpg' || files[i].type == 'image/gif' || files[i].type == 'image/jpeg' || files[i].type == 'CBM') {
        //   this.Files.push(files[i]);
        // }
        let isValidFile = this.allowedExtentions.find(a => a == files[i].name.split('.').pop().toLowerCase());
        
        if (isValidFile) {
          this.isImage = (isValidFile == "jpg" || isValidFile == "png" || isValidFile == "jpeg") ? true : false;
          if (files[i].size / 1024 / 1024 <= environment.ImageMaxSize) {
            this.Files.push(files[i]);
            this.errorMessage = "";
          }
          else {
            this.errorMessage = `Selected file size should be less then ${environment.ImageMaxSize} mb.`;
          }

         }
        else {
          //this.file.nativeElement.files[i] = null
          this.errorMessage="Selected image format is not supported, please select an image in .jpg, .jpeg or .png format.";
        }
      }
    }

    if (this.Files.length > 0) {
      this.Files.forEach((ele: any) => {
        ele = this.addImageURL(ele);
      })
    }
  }

  Cancel() {
    this.bsmodal.hide();
  }

  onScanButtonScan(buttonBarCode) {
    if (buttonBarCode) {
      if (buttonBarCode == ActionButtons.Save && this.Files.length>0) {
        this.ResponseBack(this.Files[0])
      }
    }
  }
  //// test methods
  //OpenImageInBrowser(resp) {
  //  debugger;
  //  var tt = this.base64ToArrayBuffer(resp);
  //  const blob = new Blob([tt], { type: 'image/jpeg' });

  //  const objectUrl: string = URL.createObjectURL(blob);
  //  const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;

  //  a.href = objectUrl;
  //  a.download = "test.jpg";
  //  document.body.appendChild(a);
  //  a.click();

  //}

  //base64ToArrayBuffer(base64) {
  //  var binary_string = window.atob(base64);
  //  var len = binary_string.length;
  //  var bytes = new Uint8Array(len);
  //  for (var i = 0; i < len; i++) {
  //    bytes[i] = binary_string.charCodeAt(i);
  //  }
  //  return bytes.buffer;
  //}
  ////



}
