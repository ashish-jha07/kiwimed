import { Component, OnInit } from '@angular/core';
import { MachineService } from '../../../../Services/machine.service';
import { MachineModal } from '../../../../Models/machine-modal';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { DatePipe } from '@angular/common';
@Component({
  selector: 'app-machine-list',
  templateUrl: './machine-list.component.html',
  styleUrls: ['./machine-list.component.css']
})
export class MachineListComponent implements OnInit {
  machineList: MachineModal[] = [];
  machines: MachineModal[];
  SearchString: string = "";
  pageNo: number = 1;
  pageCount: number;
  loading = false;
  total; //total no of records
  limit = 10;
  UserPermision: any;
  UserPermisionButton: any;
  constructor(
    private machineService: MachineService, private alert: CommonAlertService, private router: Router, private loader: NgxSpinnerService, private fn: SingltonserviceService, private datePipe: DatePipe) {
    debugger
    // this.UserPermision=this.fn.GetObjectByName("Machines");
    this.UserPermisionButton = fn.GetObjectByMenuName('Machines');

    // debugger
    //   // this.UserPermision=this.fn.GetObjectByName("Machines");
    //   this.UserPermisionButton=fn.GetObjectByMenuName('Machines');


  }

  ngOnInit() {
    this.GetAllMachines();
  }


  GetAllMachines(): any {

    this.loader.show();
    this.machineService.GetAllMachines(this.SearchString, this.pageNo).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.machineList = resp.data.list;
        this.machines = resp.data.list;
        // this.pageCount = resp.data.pages;
        this.total = resp.data.totalCount
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
      this.loader.hide();
    })
  }

  UpdateMachine(id) {
    if (this.UserPermisionButton && this.UserPermisionButton.isView != null && this.UserPermisionButton.isView) {
      this.router.navigateByUrl('/private/machineentry?machineId=' + id);
    }
  }
  OnSearch() {
    this.pageNo = 1;

    this.GetAllMachines();
  }
  SetPageNo(index) {
    this.pageNo = index;
    this.GetAllMachines();
  }

  goToPage(n: number): void {

    console.log(n);
    this.pageNo = n;
    this.GetAllMachines();
  }

  onNext(): void {
    this.pageNo++;
    this.GetAllMachines();

  }

  onPrev(): void {
    this.pageNo--;
    this.GetAllMachines();

  }
  ExportASXL() {
    this.loader.show();
    this.machineService.DownloadFileXl(this.SearchString).subscribe(resp => {
      this.loader.hide();
      const blob = new Blob([resp], { type: 'application/vnd.ms-excel' });
      const fileName: string = "Machine_" + this.datePipe.transform(new Date, 'dd_MM_yyyy_HH_mm_ss') + ".csv";
      const objectUrl: string = URL.createObjectURL(blob);
      const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;
      a.href = objectUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();


    })
  }
}
