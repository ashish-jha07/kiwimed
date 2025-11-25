import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { HomeService } from '../../../../Services/home.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { DatePipe } from '@angular/common';
import { Status } from '../../../../Models/response-model';
import { environment } from '../../../../../environments/environment';
import { NgxSpinnerService } from 'ngx-spinner';
import * as XLSX from 'xlsx';
import { forEach } from '@angular/router/src/utils/collection';
type AOA = any[][];
declare var $: any;

@Component({
  selector: 'app-import-instruments',
  templateUrl: './import-instruments.component.html',
  styleUrls: ['./import-instruments.component.css']
})



export class ImportInstrumentsComponent implements OnInit {
  @ViewChild('excelReader') excelReader: any;
  rowData: AOA = [];//= [[1, 2], [3, 4]];
  data: InstrumentImportModel[] = [];
  wopts: XLSX.WritingOptions = { bookType: 'xlsx', type: 'array' };
  fileName: string = 'SheetJS.xlsx';
  notRequiredProperties: any = ["VendorCatalogNo","StockTypes"];
  recordsWithError: any = [];
  constructor(private homeService: HomeService,
    private alertService: CommonAlertService,
    private instrumentService: InstrumentService,
    private loader: NgxSpinnerService) {
  }
  ngOnInit() {

  }

  onFileChange(evt: any) {
    /* wire up file reader */
    const target: DataTransfer = <DataTransfer>(evt.target);
    if (target.files.length !== 1) throw new Error('Cannot use multiple files');
    const reader: FileReader = new FileReader();
    reader.onload = (e: any) => {
      /* read workbook */
      const bstr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(bstr, { type: 'binary' });

      /* grab first sheet */
      const wsname: string = wb.SheetNames[0];
      const ws: XLSX.WorkSheet = wb.Sheets[wsname];

      /* save data */
      this.rowData = <AOA>(XLSX.utils.sheet_to_json(ws, { header: 1 }));
      this.data = [];
      debugger;
      if (this.rowData.length > 0 && this.rowData[0][1] == "Item Name") {
        this.convetRowDataIntoObject();
        this.validateInstrumentImportModels();
      }
      
    };
    reader.readAsBinaryString(target.files[0]);
  }

  convetRowDataIntoObject() {
    let item = new InstrumentImportModel();
    this.rowData.forEach((row, index) => {
      if (index == 0 || row.length == 0)
        return;

      item = new InstrumentImportModel();
      item.SNo = row[0];
      item.ItemName = row[1];
      item.ItemType = row[2];
      item.InventoryType = row[3];
      item.Category = row[4];
      item.Specification = row[5];
      item.VendorName = row[6];
      item.VendorCatalogNo = row[7];
      item.Cost = row[8];
      item.ExpiryType = row[9];
      item.ExpiryValue = row[10];
      item.Dimension = row[11];
      item.WeightInGrams = row[12];
      item.Quantity = row[13];
      item.NoOfInstruments = row[14];
      item.StockTypes = row[15];
      //check S. No duplicate
      if (this.data.filter(a => a.SNo == item.SNo).length > 0) {
        item.ErrorMessage += " Duplicate S.No.";
      }
      this.data.push(item);
    })
  }

  validateInstrumentImportModels() {
    debugger;
    for (let i = 0; i < this.data.length; i++) {
      this.validateRow(this.data[i]);
    }
  }

  validateRow(currentRow: InstrumentImportModel) {
    let errorMessage = "";
    if (!currentRow) {
      errorMessage += "Invalid details in row.";
      return;
    }
    //
    for (var prop in currentRow) {
      if (Object.prototype.hasOwnProperty.call(currentRow, prop)) {
        if (!currentRow[prop] && this.notRequiredProperties.indexOf(prop) == -1) {
          errorMessage += ` ${prop} is required.`;
        }
      }
    }
    
    currentRow.ErrorMessage = errorMessage;
  }

  fileReset() {
    this.excelReader.nativeElement.value = "";
    this.data = [];
  }

  onImportClick() {
    // check file is selected
    if (this.excelReader.nativeElement.value == '') {
      this.alertService.ShowWarningAlert('Please select a file to proceed.');
      return;
    }
    // data length
    else if (this.data.length == 0) {
      this.fileReset();
      this.alertService.ShowWarningAlert('No processable data found in selected file. Please choose file with valid records');
      return;
    }

    //let hasDuplicate = false;
    //this.data.map(v => v.SNo).sort().sort((a, b) => {
    //  if (a === b) hasDuplicate = true;
    //})
    //if (hasDuplicate) {
    //  this.alertService.ShowWarningAlert('No processable data found in selected file. Please choose file with valid records');
    //  return;
    //}
    this.recordsWithError = this.data.filter(a => a.ErrorMessage && a.ErrorMessage != '');
    if (this.recordsWithError.length > 0) {
      this.fileReset();
      //this.alertService.ShowWarningAlert('Some row has errors please correct them and try again.');
      $('#invalidRecordsDialog').modal('show');
      return;
    }
    this.loader.show();
    this.instrumentService.importInstruments(this.data).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.fileReset();
        this.alertService.ShowSuccessAlert("Data imported successfully.");
      }
      else {
        if (resp.data == null|| resp.data.length==0) {
          this.alertService.ShowErrorAlert(resp.message);
        }
        this.recordsWithError = resp.data.filter(a => a.ErrorMessage && a.ErrorMessage != '');
        if (this.recordsWithError.length > 0) {
          this.fileReset();
          $('#invalidRecordsDialog').modal('show');
        }
      }
    })

  }
  //export(): void {
  //  /* generate worksheet */
  //  const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(this.rowData);

  //  /* generate workbook and add the worksheet */
  //  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  //  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

  //  /* save to file */
  //  XLSX.writeFile(wb, this.fileName);
  //}

}

export class InstrumentImportModel {
  public SNo: any;
  public ItemName: any;
  public ItemType: any;
  public InventoryType: any;
  public Category: any;
  public Specification: any;
  public VendorName: any;
  public VendorCatalogNo: any;
  public Cost: any;
  public ExpiryType: any;
  public ExpiryValue: any;
  public Dimension: any;
  public WeightInGrams: any;
  public Quantity: any;
  public StockTypes: any;
  public NoOfInstruments: any;
  public ErrorMessage: any;
}  
