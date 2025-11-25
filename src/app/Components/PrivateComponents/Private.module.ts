import { AllRequestsComponent } from './CSSD/connected-cssd/item-requests/all-requests/all-requests.component';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ChangepasswordComponent } from './changepassword/changepassword.component';
import { SetpasswordComponent } from './Setpassword/setpassword.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { WebcamModule } from 'ngx-webcam';
import { HomeComponent } from './home/home.component';
import { TakePictureComponent, TakePictureButtonComponent } from '../../Containers/Container/take-picture/';
import { OperaterListComponent } from './Operater/operater-list/operater-list.component';
import { DataTableModule } from 'angular-6-datatable';
import { OperaterEntryComponent } from './Operater/operater-entry/operater-entry.component';
import { BsDatepickerModule, TimepickerModule, TypeaheadModule, ModalModule, TabsModule } from 'ngx-bootstrap';

import { SelectDropDownModule } from 'ngx-select-dropdown'
import { MachineListComponent } from './Machine/machine-list/machine-list.component';
import { MachineEntryComponent } from './Machine/machine-entry/machine-entry.component';
import { MachineMaintenanceEntryModalComponent } from './Machine/machine-maintenance-entry-modal/machine-maintenance-entry-modal.component';
import { PaginationComponent } from '../../Containers/Container/pagination/pagination.component';
import { InstrumentEditComponent } from './Instruments/instrument-edit/instrument-edit.component';
import { CategorylistComponent } from './Category/categorylist/categorylist.component';
import { CategoryentryComponent } from './Category/categoryentry/categoryentry.component';
import { InstrumentslistComponent } from './Instruments/instrumentslist/instrumentslist.component';
import { InstrumentaddComponent } from './Instruments/instrumentadd/instrumentadd.component';
import { AddStockInstrumentsComponent } from './Instruments/add-stock-instruments/add-stock-instruments.component';
import { DisposeInstrumentsComponent } from './Instruments/dispose-instruments/dispose-instruments.component';
import { InstrumentsHistoryComponent } from './Instruments/instruments-history/instruments-history.component';
import { InstrumentIndividuaEditComponent } from './Instruments/instrument-individua-edit/instrument-individua-edit.component';
import { SetsListComponent } from './Sets/sets-list/sets-list.component';
import { SetsAddComponent } from './Sets/sets-add/sets-add.component';
import { NumberOnlyDirective } from '../../Directives/number-only.directive';
import { MaxValueDirective } from '../../Directives/max-value.directive';
import { SetEditComponent } from './Sets/set-edit/set-edit.component';
import { SetViewInstrumentComponent } from './Sets/set-view-instrument/set-view-instrument.component';
import { AuthGuardService, CSSDAuthGuardService, ORAuthGuardService, CanDeactivateGuard } from '../../Helpers';
import { SetAddViewInstrumentModalComponent } from './Sets/set-add-view-instrument-modal/set-add-view-instrument-modal.component';
import { ItemTypeRemoveComponent } from './Sets/item-type-remove/item-type-remove.component';
import { ControlPointComponent } from './AdminControlPoint/control-point/control-point.component';
import { CSSDHeaderComponent } from './CSSD/cssdheader/cssdheader.component';
import { ItemScanComponent } from './CSSD/item-scan/item-scan.component';
import { SterilizationComponent } from './CSSD/sterilization/sterilization.component';
import { UserprofileComponent } from '../../Containers/Container/userprofile/userprofile.component';
import { OperatorScanComponent } from './CSSD/operator-scan/operator-scan.component';
import { MachineScanComponent } from './CSSD/machine-scan/machine-scan.component';
import { BarcodeComponent } from './Barcodes/barcode/barcode.component';
import { DamageRepairListComponent } from './Damaged/damage-repair-list/damage-repair-list.component';
import { EditDamagedComponent } from './Damaged/edit-damaged/edit-damaged.component';
import { EditRepairModalComponent } from './Damaged/edit-repair-modal/edit-repair-modal.component';
import { DiscardModalComponent } from './Damaged/discard-modal/discard-modal.component';
import { MissingListComponent } from './Missing/missing-list/missing-list.component';
import { MissingEntryComponent } from './Missing/missing-entry/missing-entry.component';
import { MissingEditComponent } from './Missing/missing-edit/missing-edit.component';
import { OTPatientScanComponent } from './PatientAssociation/otpatient-scan/otpatient-scan.component';
import { OTPatientAssociationComponent } from './PatientAssociation/otpatient-association/otpatient-association.component';
import { OtoperatorscanComponent } from './PatientAssociation/otoperatorscan/otoperatorscan.component';
import { EntryDamagedComponent } from './Damaged/entry-damaged/entry-damaged.component';
import { MachineReportsComponent } from './Reports/machine-reports/machine-reports.component';
import { OperatorReportsComponent } from './Reports/operator-reports/operator-reports.component';
import { ReportListComponent } from './Reports/report-list/report-list.component';
import { ProfileComponent } from './home/profile/profile.component';
import { InventoryFileUploaderComponent } from './inventory-file-uploader/inventory-file-uploader.component';
import { ReceiveLoanerFileUploaderComponent } from './CSSD/decontamination/decon-receive-lonar-items/ReceiveLoaner-file-uploader/ReceiveLoaner-file-uploader.component';
import { InventoryFileUploaderModalComponent } from './inventory-file-uploader-modal/inventory-file-uploader-modal.component';
import { SterilizationReviewComponent } from './CSSD/sterilization-review/sterilization-review.component';
import { AdminoperatorreportComponent } from './Reports/adminoperatorreport/adminoperatorreport.component';
import { OtoperatorreportComponent } from './Reports/otoperatorreport/otoperatorreport.component';
import { MachineoperatorComponent } from './Reports/machine-reports/machineoperator/machineoperator.component';
import { MachinestatusComponent } from './Reports/machine-reports/machinestatus/machinestatus.component';
import { NextppmdateComponent } from './Reports/machine-reports/nextppmdate/nextppmdate.component';
import { LotnumberComponent } from './Reports/machine-reports/lotnumber/lotnumber.component';
import { SterilizationinfoComponent } from './Reports/machine-reports/sterilizationinfo/sterilizationinfo.component';
import { NotificationComponent } from './notification/notification.component';
import { PatientitemreportComponent } from './Reports/otoperatorreport/patientitemreport/patientitemreport.component';
import { PatientitemreportdetailComponent } from './Reports/otoperatorreport/patientitemreportdetail/patientitemreportdetail.component';
import { SetreportComponent } from './Reports/setreport/setreport.component';
import { NotificationModalComponent } from './notification/notification-modal/notification-modal.component';
import { MissingreportComponent } from './Reports/missingreport/missingreport.component';
import { DamagereportComponent } from './Reports/damagereport/damagereport.component';
import { SenttorepairreportComponent } from './Reports/senttorepairreport/senttorepairreport.component';
import { DescardedreportComponent } from './Reports/descardedreport/descardedreport.component';
import { FrequentlyusedinstrumentreportComponent } from './Reports/frequentlyusedinstrumentreport/frequentlyusedinstrumentreport.component';
import { NeverusedinstrumentreportComponent } from './Reports/neverusedinstrumentreport/neverusedinstrumentreport.component';
import { SingleinstrumentreportComponent } from './Reports/singleinstrumentreport/singleinstrumentreport.component';
import { InstrumentpurchasereportComponent } from './Reports/instrumentpurchasereport/instrumentpurchasereport.component';
import { SerializediteminfoComponent } from './Reports/machine-reports/serializediteminfo/serializediteminfo.component';
import { PatientmrnnoreportComponent } from './Reports/patientmrnnoreport/patientmrnnoreport.component';
import { MachineperformancereportComponent } from './Reports/machineperformancereport/machineperformancereport.component';
import { AutoclavemachinereportComponent } from './Reports/machineperformancereport/autoclavemachinereport/autoclavemachinereport.component';
import { OTPatientAssociationModalComponent } from './PatientAssociation/otpatient-association-modal/otpatient-association-modal.component';
import { HomeRoleGuardService } from '../../Helpers/home-role-guard.service';
import { FileExportComponent } from './file-export/file-export.component';
import { NumericOnlyDirective } from '../../Directives/numeric-only.directive';
import { OTLocationComponent } from './PatientAssociation/otlocation/otlocation.component';
import { AllLocationListComponent, AllLocationEntryModelComponent } from './all-locations';
//SAM -Storate Area Module
import { SAMHeaderComponent, SAMOperatorScanComponent, SAMLocationComponent, ChangeItemLocationComponent } from './SAM';
import { SterileStorageNavbarComponent } from '../../Containers/Container/sterile-storage-navbar/sterile-storage-navbar.component';
// Incident Reporting
import { IncidentsComponent, IncidentListComponent, IncidentEntryModelComponent, IncidentTypeEntryModelComponent } from './CSSD/incident-reporting';
// Location Monitoring
import {
  CSSDDashBoardComponent, CSSDLocationComponent, CSSDChangeLocationComponent, CSSDLocationTitleComponent, LocationMonitoringComponent, StorageAreaReportsComponent,
  CSSDDashboardDepartmentItemsComponent, StorageTrolleysComponent, StorageTrolleyItemsComponent
} from './CSSD';
// Dispatch Items
import { CartScanComponent, CartItemScanComponent, DispatchItemDetailsComponent, CartItemScanEntryModelComponent } from './CSSD/dispatch-items';
import {
  ORDispatchCartScanComponent, ORDispatchCartItemScanComponent, ORDispatchItemDetailsComponent,
  ORDispatchCartItemScanEntryModelComponent
} from './OperatingRoom/ORDispatch';
// Receive Items
import { ReceiveCartScanComponent, ReceiveCartItemScanComponent, ReceiveItemDetailsComponent, ReceiveItemIncidentEntryModelComponent } from './CSSD/receive-items';
//OT Receive
import { ORReceiveCartScanComponent, ORReceiveCartItemScanComponent, ORReceiveItemDetailsComponent, ORReceiveItemIncidentEntryModelComponent } from './OperatingRoom/or-received-items';
//Decon Receive
import {
  DeconReceiveCartScanComponent, DeconReceiveCartItemScanComponent, DeconReceiveItemDetailsComponent,
  DeconReceiveItemIncidentEntryModelComponent
} from './CSSD/decontamination/decon-receive-items';
// Decon Cleaning
//Decon Receive
import { CleaningItemScanComponent, CleaningItemDetailsComponent } from './CSSD/decontamination/cleaning';
// Control & Packing
import { ControlPackingNavbarComponent } from './CSSD/control-packing';
//decon
import { DecontaminationPackingNavbarComponent } from './CSSD/decontamination/decontamination-navbar/decontamination-packing-navbar.component';
// Asambly & Packing
import {
  AssemblyPackingNavbarComponent, AssemblyItemScanComponent, AssemblyItemDetailsComponent, FastTrackitems, PackedItemsComponent,
  AssemblyAlterPackedSetComponent, AssemblySetContentComponent
} from './CSSD/control-packing/assembly-packing';
// Load Sterilizer
import { LoadSterilizerMachineScanComponent, LoadSterilizerItemScanComponent } from './CSSD/control-packing/load-sterilizer';
// Unoad Sterilizer
import {
  UnloadSterilizerMachineScanComponent, UnloadSterilizerItemScanComponent,
  UnloadSterilizerIncidentEntryModelComponent
} from './CSSD/control-packing/unload-sterilizer';
//unLoad Disinfection
import {
  UnloadDisinfectionMachineScanComponent, UnloadDisinfectionItemScanComponent,
  UnloadDisinfectionIncidentEntryModelComponent,
} from './CSSD/decontamination/unload-disinfection';
//BI Monitoring
import { BIMonitoringComponent } from './CSSD/control-packing/bi-monitoring/bi-monitoring.component';
// Recall Lot
import { RecallLotComponent, RecallReportComponent, TriggerRecallComponent, BIRecallsComponent } from './CSSD/control-packing/recall-lot';
// Connected CSSD
import { CentralInventoryComponent, ItemRequestsComponent, SentItemsComponent, ReceivedCssdItemsComponent } from './CSSD/connected-cssd';
//Load Disinfection
import { LoadDisinfectionItemScanComponent, LoadDisinfectionMachineScanComponent, LoadDisinfectionComponent } from './CSSD/decontamination/load-disinfection';
import { ORDashboardComponent } from './OperatingRoom/or-dashboard/or-dashboard.component'
import { TimePickComponent } from './time-pick/time-pick.component';
import { MachineMaintenanceEditModalComponent } from './Machine/machine-maintenance-edit-modal/machine-maintenance-edit-modal.component';
import { BrowserModule } from '@angular/platform-browser';
import { FocusOnFirstInvalidControlDirective } from '../../Directives/focus-on-first-invalid-control.directive';
import { SharedModule } from '../../shared.module';
import { ORLocationComponent } from './OperatingRoom/OTlocation/orlocation.component';
import { ReceivedItemsComponent } from './OperatingRoom/ReceivedItem/ReceivedItems.component';
import { ReportIncidentComponent } from './OperatingRoom/ReportIncident/ReportIncident.component';
import { PatientAssociationComponent } from './OperatingRoom/PatientAssociation/PatientAssociation.component';
import { ORoperatorscanComponent } from './OperatingRoom/ScanOperator/oroperatorscan.component';
import { ORPatientScanComponent } from './OperatingRoom/ORPatientScan/orpatient-scan.component';
import { PatientassoicationreportComponent } from './Reports/PatientAssociationReport/patientassoicationreport.component';
import {
  NearExpiryItemsReportComponent, ExpiredItemsReportComponent, CurrentStockReportComponent, TimeAnalysisReportComponent,
  BIMonitoringDetailsReportComponent, DecontaminationDetailsReportComponent, InstrumentUsageCountReportComponent, InstrumentUsageDetailReportComponent
} from './Reports';
import { CaseCartAddComponent } from './CaseCartInventory/AddCaseCart/CaseCart-add.component'
import { CartListComponent } from './CaseCartInventory/CaseCartListing/CaseCart-list.component';
import { IncidentLocationComponent } from './OperatingRoom/IncidentLocation/IncidentLocation.component'
import { SetdetailCssdComponent } from './../PrivateComponents/CSSD/connected-cssd/setdetail-cssd/setdetail-cssd.component';
import { MinValueDirective } from './../../Directives/min-value.directive';
import { LCOperatorScanComponent, LCHeaderComponent, LCLocationComponent } from './location_monitoring';

import { VechileAddComponent } from './../PrivateComponents/TransportVehicleInventory/AddVehicle/Vehicle-add.component';
import { VehicleListComponent } from './../PrivateComponents/TransportVehicleInventory/VehicleListing/Vehicle-list.component'
import { GPSAddComponent } from './../PrivateComponents/TransportVehicleInventory/GPSAdd/GPSAdd.component';
import {
  DistributionCartScanComponent, DistributionCartItemScanComponent, DistributionOperatorScanComponent, DistributionItemDetailsComponent,
  DistributionItemScanEntryModelComponent
} from './distribution';
import {
  CountSheetComponent
} from '../PrivateComponents/distribution/CountSheet/CountSheet.component';
import { LabelCodeComponent } from '../PrivateComponents/CSSD/control-packing/LabelCode/LabelCode.component';
import { ReceiveLonarItemsComponent } from '../PrivateComponents/CSSD/decontamination/decon-receive-lonar-items/decon-receive-lonar-items.component';
import { SupportLayoutComponent, CreateTicketComponent, TicketListComponent, EditTicketComponent, TicketLogComponent } from '../../Containers/Container/support'
import { ChartsModule } from 'ng2-charts';
import { UnloadDisinfectionComponent } from './CSSD/decontamination/unload-disinfection/unload-disinfection.component';
import { IncomingRequestsComponent } from './CSSD/connected-cssd/item-requests/incoming-requests/incoming-requests.component';
import { OutgoingRequestsComponent } from './CSSD/connected-cssd/item-requests/outgoing-requests/outgoing-requests.component';
import { CssdTransferredItemsComponent } from './CSSD/connected-cssd/cssd-transferred-items/cssd-transferred-items.component';
import { GoogleChartsModule } from 'angular-google-charts';
//EQUIPMENTS-LOGGING
import { EquipmentsLoggingDashboardComponent, SterilizationCycleResultComponent, EquipmentDetailComponent } from './equipments-logging';
import { CreateNewCaseComponent } from './OperatingRoom/or-scheduler/create-new-case/create-new-case.component';
import { CaseListingComponent } from './OperatingRoom/or-scheduler/case-listing/case-listing.component';
import { ORReceivedCartsListComponent } from './OperatingRoom/or-received-carts';
import { CaseCartPreparationComponent } from './CSSD/case-carts/case-cart-preparation/case-cart-preparation.component';
import { CaseCartListsComponent } from './CSSD/case-carts/case-cart-lists/case-cart-lists.component';
import { OTCompleteRecivedCartComponent } from './OperatingRoom/or-received-carts/otcomplete-recived-cart/otcomplete-recived-cart.component';
import {NgxPrintModule} from 'ngx-print';
import { CommonConfirmationOnLeaveComponent } from './common-confirmation-on-leave/common-confirmation-on-leave.component';
import { ButtonScanDetectorDirective } from '../../Directives/button-scan-detector.directive';
import { InputFocusDirective } from '../../Directives/input-focus.directive';
import { ValidateSetItemsComponent } from './OperatingRoom/validate-set-items/validate-set-items.component'
import { OutSorucingSetsListComponent, OutSorucingSetsEntryComponent } from './CSSD/OutSorucing-sets';
import { HospitalconfigurationentryComponent } from './Hospital-configuration/hospitalconfigurationentry/hospitalconfigurationentry.component';
import { HospitalconfigurationviewComponent } from './Hospital-configuration/hospitalconfigurationview/hospitalconfigurationview.component';
import { CreateLocationDepartment } from './location-department/create-location-department/create-location-department.component';
import { LocationDepartmentViewComponent } from './location-department/locationdepartmentview/locationdepartmentview.component';
import { OTComponent } from './location-department/OT/OT.component';
import { OPDComponent } from './location-department/OPD/OPD.component';
import { UserRPCreateComponent } from './user-role-permissions/user-rpcreate/user-rpcreate.component';
import { UserRPListingComponent } from './user-role-permissions/user-rplisting/user-rplisting.component';


const routes: Routes = [
  { path: '', redirectTo: 'home' },
  { path: 'home', component: HomeComponent, canActivate: [AuthGuardService] },
  { path: 'changepassword', component: ChangepasswordComponent, canActivate: [AuthGuardService,] },
  { path: 'setpassword', component: SetpasswordComponent, canActivate: [AuthGuardService] },
  { path: 'operaters', component: OperaterListComponent, canActivate: [AuthGuardService] },
  { path: 'operatorentry', component: OperaterEntryComponent, canActivate: [AuthGuardService] , canDeactivate: [CanDeactivateGuard]},
  { path: 'categories', component: CategorylistComponent, canActivate: [AuthGuardService] },
  
   { path: 'hospitalConfigurationadd', component: HospitalconfigurationentryComponent , canActivate: [AuthGuardService] },
   { path: 'hospitalConfiguration', component: HospitalconfigurationviewComponent , canActivate: [AuthGuardService] },
   { path: 'locationdepartmentconfigcreate', component: CreateLocationDepartment , canActivate: [AuthGuardService] },
   { path: 'locationdepartmentconfig', component: LocationDepartmentViewComponent , canActivate: [AuthGuardService] },

  //  { path: 'user-roles-persmission-listing', component: UserRPCreateComponen, canActivate: [AuthGuardService], data: { breadcrumb: 'user role listing' } },
  { path: 'user-roles-persmission-listing', component: UserRPListingComponent, canActivate: [AuthGuardService], data: { breadcrumb: 'user role listing' } }, 
  { path: 'user-roles-persmission', component: UserRPCreateComponent, canActivate: [AuthGuardService], data: { breadcrumb: 'user role create' } },
   { path: 'user-roles-persmission-create/viewmode', component: UserRPCreateComponent, canActivate: [AuthGuardService], data: { breadcrumb: 'user role permission View ' } },
   { path: 'user-roles-persmission/:id', component: UserRPCreateComponent, canActivate: [AuthGuardService], data: { breadcrumb: 'user role permission edit' } },
   
  { path: 'categoryentry', component: CategoryentryComponent, canActivate: [AuthGuardService] },
  { path: 'instruments', component: InstrumentslistComponent, canActivate: [AuthGuardService] },
  { path: 'instrumentadd', component: InstrumentaddComponent, canActivate: [AuthGuardService], canDeactivate: [CanDeactivateGuard] },
  { path: 'machines', component: MachineListComponent, canActivate: [AuthGuardService] },
  { path: 'machineentry', component: MachineEntryComponent, canActivate: [AuthGuardService] , canDeactivate: [CanDeactivateGuard]},
  { path: 'instrumentedit/:id', component: InstrumentEditComponent, canActivate: [AuthGuardService] },
  { path: 'instrumentaddstock', component: AddStockInstrumentsComponent, canActivate: [AuthGuardService] },
  { path: 'sets', component: SetsListComponent, canActivate: [AuthGuardService] },
  { path: 'setadd', component: SetsAddComponent, canActivate: [AuthGuardService] , canDeactivate: [CanDeactivateGuard] },
  { path: 'setedit/:id', component: SetEditComponent, canActivate: [AuthGuardService] },
  { path: 'viewinstrument/:id', component: SetViewInstrumentComponent, canActivate: [AuthGuardService] },
  { path: 'removeitem', component: ItemTypeRemoveComponent, canActivate: [AuthGuardService] },
  { path: 'setaddinstrumemnt/:setid', component: InstrumentaddComponent, canActivate: [AuthGuardService] },
  { path: 'controlPoint', component: ControlPointComponent, canActivate: [AuthGuardService] },
  { path: 'cssditemscan', component: ItemScanComponent, canActivate: [AuthGuardService] },
  { path: 'cssdsterilization', component: SterilizationComponent, canActivate: [AuthGuardService] },
  { path: 'cssdoperatorscan', component: OperatorScanComponent, canActivate: [AuthGuardService] },
  { path: 'cssdmachinescan', component: MachineScanComponent, canActivate: [AuthGuardService] },
  { path: 'cssdheader', component: CSSDHeaderComponent, canActivate: [AuthGuardService] },
  { path: 'sterilizationreview', component: SterilizationReviewComponent, canActivate: [AuthGuardService] },
  { path: 'damagedRepairList', component: DamageRepairListComponent },
  { path: 'damagedEntry', component: EntryDamagedComponent, canDeactivate: [CanDeactivateGuard] },
  { path: 'editDamaged', component: EditDamagedComponent },
  { path: 'missingList', component: MissingListComponent, canActivate: [AuthGuardService] },
  { path: 'missingEntry', component: MissingEntryComponent, canActivate: [AuthGuardService], canDeactivate: [CanDeactivateGuard] },
  { path: 'missingEdit', component: MissingEditComponent, canActivate: [AuthGuardService] },
  { path: "patientAssociation/:id", component: OTPatientAssociationComponent, canActivate: [AuthGuardService] },
  { path: "otpatientscan", component: OTPatientScanComponent, canActivate: [AuthGuardService] },
  { path: "otoperatorscan", component: OtoperatorscanComponent, canActivate: [AuthGuardService] },
  { path: "operatorreports", component: OperatorReportsComponent, canActivate: [AuthGuardService] },
  { path: "machineReports", component: MachineReportsComponent, canActivate: [AuthGuardService] },
  { path: "reportlist", component: ReportListComponent, canActivate: [AuthGuardService] },
  { path: "profile", component: ProfileComponent, canActivate: [AuthGuardService] },
  { path: "adminoperatorreport/:id", component: AdminoperatorreportComponent, canActivate: [AuthGuardService] },
  { path: "otoperatorreport/:id", component: OtoperatorreportComponent, canActivate: [AuthGuardService] },
  { path: "machineoperator", component: MachineoperatorComponent, canActivate: [AuthGuardService] },
  { path: "machinestatus", component: MachinestatusComponent, canActivate: [AuthGuardService] },
  { path: "nextppmdate", component: NextppmdateComponent, canActivate: [AuthGuardService] },
  { path: "lotnumber", component: LotnumberComponent, canActivate: [AuthGuardService] },
  { path: "sterilizationinfo", component: SterilizationinfoComponent, canActivate: [AuthGuardService] },
  { path: "patientassocitationitem", component: PatientitemreportComponent, canActivate: [AuthGuardService] },
  { path: "patientitemreportdetil", component: PatientitemreportdetailComponent, canActivate: [AuthGuardService] },
  { path: "setreport", component: SetreportComponent, canActivate: [AuthGuardService] },
  { path: "notifications", component: NotificationComponent, canActivate: [AuthGuardService] },
  { path: "notifications/:id", component: NotificationComponent, canActivate: [AuthGuardService] },
  { path: "missingreport", component: MissingreportComponent, canActivate: [AuthGuardService] },
  { path: "damagereport", component: DamagereportComponent, canActivate: [AuthGuardService] },
  { path: "senttorepair", component: SenttorepairreportComponent, canActivate: [AuthGuardService] },
  { path: "descarderreport", component: DescardedreportComponent, canActivate: [AuthGuardService] },
  { path: "frequentlyusedinstrumentreport", component: FrequentlyusedinstrumentreportComponent, canActivate: [AuthGuardService] },
  { path: "neverusedinstrumentreport", component: NeverusedinstrumentreportComponent, canActivate: [AuthGuardService] },
  { path: "singleinstrumentreport", component: SingleinstrumentreportComponent, canActivate: [AuthGuardService] },
  { path: "instrumentpurchasereport", component: InstrumentpurchasereportComponent, canActivate: [AuthGuardService] },
  { path: "serializediteminfo", component: SerializediteminfoComponent, canActivate: [AuthGuardService] },
  { path: "patientmrno", component: PatientmrnnoreportComponent, canActivate: [AuthGuardService] },
  { path: "machineperformancereport", component: MachineperformancereportComponent, canActivate: [AuthGuardService] },
  { path: "autoclavereport", component: AutoclavemachinereportComponent, canActivate: [AuthGuardService] },
  { path: "otlocation", component: OTLocationComponent, canActivate: [AuthGuardService] },
  { path: "alllocations", component: AllLocationListComponent, canActivate: [AuthGuardService] },
 
  // SAM- Storage Area Module
  {
    path: 'sterile-storage', component: SterileStorageNavbarComponent,
    children: [
      { path: '', component: ChangeItemLocationComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'sam-operator', component: SAMOperatorScanComponent, canActivate: [AuthGuardService], },
      { path: 'sam-location', component: SAMLocationComponent, canActivate: [AuthGuardService], },
      { path: 'change-item-location/:itemId', component: ChangeItemLocationComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'cart-scan', component: CartScanComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'cart-item-scan/:cartId', component: CartItemScanComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'dispatch-item-details', component: DispatchItemDetailsComponent, canActivate: [CSSDAuthGuardService], },
      //receive items
      { path: 'receive-cart-scan', component: ReceiveCartScanComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'receive-cart-item-scan/:cartId', component: ReceiveCartItemScanComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'receive-item-details', component: ReceiveItemDetailsComponent, canActivate: [CSSDAuthGuardService], },
      // reports
      { path: "reports", component: StorageAreaReportsComponent, canActivate: [CSSDAuthGuardService] },
      //storage trolley
      { path: 'storage-trolleys', component: StorageTrolleysComponent, canActivate: [CSSDAuthGuardService] },
      { path: 'storage-trolleys-items/:trolleyId', component: StorageTrolleyItemsComponent, canActivate: [CSSDAuthGuardService] },


      
    ]
  },
  // Control & Packing
  {
    path: 'control-packing', component: ControlPackingNavbarComponent, canActivate: [CSSDAuthGuardService],
    children: [
      { path: '', redirectTo: "assembly-packing", pathMatch: 'full', },
      {
        path: 'assembly-packing', component: AssemblyPackingNavbarComponent,
        children: [
          { path: '', redirectTo: "item-scan/1", pathMatch: 'full', },
          { path: 'item-scan/:typeId', component: AssemblyItemScanComponent, },
          { path: 'item-details/:itemId', component: AssemblyItemDetailsComponent, canDeactivate: [CanDeactivateGuard] },
          { path: 'set-content-item-scan/:typeId', component: AssemblyItemScanComponent, },
          { path: 'set-content/:labelCode', component: AssemblySetContentComponent, },
          { path: 'alter-packed-item-scan/:typeId', component: AssemblyItemScanComponent, },
          { path: 'alter-packed-set/:itemId', component: AssemblyAlterPackedSetComponent, },
          { path: "FasttrackItems", component: FastTrackitems },
          { path: "PackedItems", component: PackedItemsComponent },
        ]
      },
      { path: 'load-sterilizer-machine-scan', component: LoadSterilizerMachineScanComponent, },
      { path: 'load-sterilizer-item-scan/:machineId', component: LoadSterilizerItemScanComponent, canDeactivate: [CanDeactivateGuard]},
      { path: 'unload-sterilizer-machine-scan', component: UnloadSterilizerMachineScanComponent, },
      { path: 'unload-sterilizer-item-scan/:machineId', component: UnloadSterilizerItemScanComponent, canDeactivate: [CanDeactivateGuard]},
      { path: 'bi-monitoring', component: BIMonitoringComponent, },
      //Recall Lot
      {
        path: 'recall-lot', component: RecallLotComponent,
        children: [
          { path: '', redirectTo: "bi-recalls", pathMatch: 'full', },
          { path: 'bi-recalls', component: BIRecallsComponent, },
          { path: 'trigger-recall/:typeId', component: TriggerRecallComponent, },
          { path: "recall-report", component: RecallReportComponent },
        ]
      },
    ]
  },
  //Connected CSSD
  {
    path: 'connected-cssd',
    children: [
      { path: '', redirectTo: "central-inventory", pathMatch: 'full', },
      { path: 'central-inventory', component: CentralInventoryComponent, },
      { path: 'item-requests', component: ItemRequestsComponent, },
      { path: 'sent-items', component: SentItemsComponent, },
      { path: 'received-items', component: ReceivedCssdItemsComponent, },
      { path: 'transferred-items', component: CssdTransferredItemsComponent },

    ]
  },
  //case cart
  {
    path: 'case-cart',
    children: [
      { path: '', redirectTo: "case-cart-list", pathMatch: 'full', },
      { path: 'case-cart-list', component: CaseCartListsComponent },
      { path: 'case-cart-preparation', component: CaseCartPreparationComponent, canDeactivate: [CanDeactivateGuard] },
    ]
  },
  // De Con
  {
    path: 'de-con', component: DecontaminationPackingNavbarComponent,
    children: [
      { path: '', component: DeconReceiveCartScanComponent, canActivate: [CSSDAuthGuardService], },
      //receive items
      { path: 'decon-receive-cart-scan', component: DeconReceiveCartScanComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'decon-receive-cart-item-scan/:cartId', component: DeconReceiveCartItemScanComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'decon-receive-item-details', component: DeconReceiveItemDetailsComponent, canActivate: [CSSDAuthGuardService], },
      //load disinfection
      { path: 'decon-disinfection', component: LoadDisinfectionComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'decon-disinfection-machinescan/:dinfectionType', component: LoadDisinfectionMachineScanComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'decon-disinfection-item-scan', component: LoadDisinfectionItemScanComponent, canActivate: [CSSDAuthGuardService], canDeactivate: [CanDeactivateGuard] },
      { path: 'decon-receive-lonar-item', component: ReceiveLonarItemsComponent, canActivate: [CSSDAuthGuardService], },
      //cleaning
      { path: 'decon-cleaning-item-scan', component: CleaningItemScanComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'decon-cleaning-item-details/:itemId', component: CleaningItemDetailsComponent, canActivate: [CSSDAuthGuardService], canDeactivate: [CanDeactivateGuard] },
      //unload
      { path: 'decon-unload-disinfection', component: UnloadDisinfectionComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'decon-unload-disinfection-machinescan/:dinfectionType', component: UnloadDisinfectionMachineScanComponent, canActivate: [CSSDAuthGuardService], },
      { path: 'decon-unload-disinfection-item-scan', component: UnloadDisinfectionItemScanComponent, canActivate: [CSSDAuthGuardService], canDeactivate: [CanDeactivateGuard] },
    ]
  },
  { path: "recall-details-report/:callFrom/:lotNumber", component: RecallReportComponent },
  { path: 'trigger-recall-details/:typeId', component: TriggerRecallComponent, },
  // Incident Reporting
  { path: "incidents", component: IncidentsComponent, canActivate: [AuthGuardService] },
  { path: "create-incident/:id", component: IncidentEntryModelComponent, canActivate: [AuthGuardService] },
  //
  { path: "cssd-dashboard", component: CSSDDashBoardComponent, canActivate: [AuthGuardService] },
  { path: "cssd-dashboard-department-items", component: CSSDDashboardDepartmentItemsComponent, canActivate: [AuthGuardService] },
  { path: "cssd-location", component: CSSDLocationComponent, canActivate: [AuthGuardService] },
  { path: "cssd-change-location", component: CSSDChangeLocationComponent, canActivate: [AuthGuardService] },
  { path: "location-monitoring", component: LocationMonitoringComponent, canActivate: [CSSDAuthGuardService] },
  { path: "or-dashboard", component: ORDashboardComponent, canActivate: [AuthGuardService] },
  { path: "orlocation", component: ORLocationComponent, canActivate: [AuthGuardService] },
  { path: "ReceiveOTitem", component: ReceivedItemsComponent, canActivate: [ORAuthGuardService] },
  { path: "ReportIncident", component: ReportIncidentComponent, canActivate: [AuthGuardService] },
  { path: "PatientAssocation/:id", component: PatientAssociationComponent, canActivate: [ORAuthGuardService], canDeactivate:[CanDeactivateGuard]},
  { path: "OROperatorScan", component: ORoperatorscanComponent, canActivate: [AuthGuardService] },
  { path: "ORPatientScan", component: ORPatientScanComponent, canActivate: [ORAuthGuardService] },
  { path: "PatientAssocationReport", component: PatientassoicationreportComponent, canActivate: [ORAuthGuardService] },
  //OT dispatch
  { path: 'OT-cart-scan', component: ORDispatchCartScanComponent, canActivate: [ORAuthGuardService], },
  { path: 'OT-cart-item-scan/:cartId', component: ORDispatchCartItemScanComponent, canActivate: [ORAuthGuardService], },
  { path: 'OT-dispatch-item-details', component: ORDispatchItemDetailsComponent, canActivate: [ORAuthGuardService], },
  //OT receive
  { path: 'OT-receive-cart-scan', component: ORReceiveCartScanComponent, canActivate: [ORAuthGuardService], },
  { path: 'OT-receive-cart-item-scan/:cartId', component: ORReceiveCartItemScanComponent, canActivate: [ORAuthGuardService], canDeactivate:[CanDeactivateGuard] },
  { path: 'OT-receive-item-details', component: ORReceiveItemDetailsComponent, canActivate: [ORAuthGuardService], },
  { path: "near-expiry-items-report", component: NearExpiryItemsReportComponent, canActivate: [AuthGuardService] },
  { path: "expired-items-report", component: ExpiredItemsReportComponent, canActivate: [AuthGuardService] },
  { path: "current-stock-report", component: CurrentStockReportComponent, canActivate: [AuthGuardService] },
  { path: "time-analysis-report", component: TimeAnalysisReportComponent, canActivate: [AuthGuardService] },
  { path: "decontamination-details-report", component: DecontaminationDetailsReportComponent, canActivate: [AuthGuardService] },
  { path: "bi-monitoring-details-report", component: BIMonitoringDetailsReportComponent, canActivate: [AuthGuardService] },
  { path: "instrument-usage-count-report", component: InstrumentUsageCountReportComponent, canActivate: [AuthGuardService] },
  { path: "instrument-usage-detail-report/:itemId", component: InstrumentUsageDetailReportComponent, canActivate: [AuthGuardService] },
  { path: "AddCaseCart", component: CaseCartAddComponent, canActivate: [AuthGuardService] , canDeactivate: [CanDeactivateGuard]},
  { path: "SelectLocation", component: IncidentLocationComponent, canActivate: [AuthGuardService] },
  { path: "CaseCartList", component: CartListComponent, canActivate: [AuthGuardService] },
  { path: "EditCaseCart/:id", component: CaseCartAddComponent, canActivate: [AuthGuardService] },
  { path: "AddVehicle", component: VechileAddComponent, canActivate: [AuthGuardService] , canDeactivate: [CanDeactivateGuard] },
  { path: "VehicleList", component: VehicleListComponent, canActivate: [AuthGuardService] },
  { path: "EditVehcile/:id", component: VechileAddComponent, canActivate: [AuthGuardService] },
  { path: "distribution-operator-scan", component: DistributionOperatorScanComponent, canActivate: [AuthGuardService] },
  { path: "distribution-cart-scan", component: DistributionCartScanComponent, canActivate: [AuthGuardService] },
  { path: "distribution-cart-item-scan/:cartId", component: DistributionCartItemScanComponent, canActivate: [AuthGuardService] },
  { path: "distribution-cart-item-details", component: DistributionItemDetailsComponent, canActivate: [AuthGuardService] },
  { path: 'support', component: SupportLayoutComponent },
  { path: 'raiseticket', component: CreateTicketComponent },
  { path: 'ticketlist', component: TicketListComponent },
  { path: 'editticket', component: EditTicketComponent },
  { path: 'ticketlogs', component: TicketLogComponent },
  {
    path: 'equipments-logging',
    children: [
      { path: '', redirectTo: "dashboard", pathMatch: 'full', },
      { path: 'dashboard', component: EquipmentsLoggingDashboardComponent },
      { path: 'equipment-detail/:machineBarCode', component: EquipmentDetailComponent }
    ]
  },
  // outsourcing sets
  {
    path: 'outsourcing-sets',
    children: [
      { path: '', redirectTo: "list", pathMatch: 'full', },
      { path: 'list', component: OutSorucingSetsListComponent },
      { path: 'create', component: OutSorucingSetsEntryComponent },
      { path: 'edit/:id', component: OutSorucingSetsEntryComponent }
    ]
  },
 // OT SCHEDULER
  { path: 'create-new-case', component: CreateNewCaseComponent, canActivate: [AuthGuardService],canDeactivate: [CanDeactivateGuard] },
  { path: 'edit-case-request/:caseId', component: CreateNewCaseComponent, canActivate: [AuthGuardService], canDeactivate: [CanDeactivateGuard] },
  { path: 'or-case-listing', component: CaseListingComponent, canActivate: [AuthGuardService] },
  
 // OR RECEIVED CARTS
 { path: 'or-received-carts', component: ORReceivedCartsListComponent, canActivate: [AuthGuardService] },
  { path: 'or-complete-received-cart', component: OTCompleteRecivedCartComponent, canActivate: [AuthGuardService] },

 // { path: 'import-instruments', component: ImportInstrumentsComponent },
 { path: '**', redirectTo: 'home' },
 //cssd Modules
 {
  path: 'sterile-storage', component: SterileStorageNavbarComponent,
  children: [
    { path: '', component: ChangeItemLocationComponent, canActivate: [CSSDAuthGuardService], },
    { path: 'sam-operator', component: SAMOperatorScanComponent, canActivate: [AuthGuardService], },
    { path: 'sam-location', component: SAMLocationComponent, canActivate: [AuthGuardService], },
    { path: 'change-item-location', component: ChangeItemLocationComponent, canActivate: [CSSDAuthGuardService], },
    { path: 'cart-scan', component: CartScanComponent, canActivate: [CSSDAuthGuardService], },
    { path: 'cart-item-scan/:cartId', component: CartItemScanComponent, canActivate: [CSSDAuthGuardService], },
    { path: 'dispatch-item-details', component: DispatchItemDetailsComponent, canActivate: [CSSDAuthGuardService], },
    //receive items
    { path: 'receive-cart-scan', component: ReceiveCartScanComponent, canActivate: [CSSDAuthGuardService], },
    { path: 'receive-cart-item-scan/:cartId', component: ReceiveCartItemScanComponent, canActivate: [CSSDAuthGuardService], },
    { path: 'receive-item-details', component: ReceiveItemDetailsComponent, canActivate: [CSSDAuthGuardService], },
    // reports
    { path: "reports", component: StorageAreaReportsComponent, canActivate: [CSSDAuthGuardService] },
  ]
},

// Incident Reporting
  { path: "incidents", component: ControlPackingNavbarComponent, canActivate: [CSSDAuthGuardService] },
{ path: "create-incident/:id", component: IncidentEntryModelComponent, canActivate: [AuthGuardService] },
{ path: "cssd-dashboard", component: CSSDDashBoardComponent, canActivate: [CSSDAuthGuardService] },
{ path: "cssd-location", component: CSSDLocationComponent, canActivate: [AuthGuardService] },
{ path: "cssd-change-location", component: CSSDChangeLocationComponent, canActivate: [AuthGuardService] },
{ path: "location-monitoring", component: LocationMonitoringComponent, canActivate: [CSSDAuthGuardService] },
  { path: 'control-packing', component: ControlPackingNavbarComponent },

]
@NgModule({
  declarations: [
    HomeComponent,
    ChangepasswordComponent,
    SetpasswordComponent,
    OperaterListComponent,
    OperaterEntryComponent,
    CategorylistComponent,
    CategoryentryComponent,
    InstrumentslistComponent,
    InstrumentaddComponent,
    MachineListComponent,
    MachineEntryComponent,
    MachineMaintenanceEntryModalComponent,
    MachineMaintenanceEditModalComponent,
    PaginationComponent,
    InstrumentEditComponent,
    AddStockInstrumentsComponent,
    DisposeInstrumentsComponent,
    InstrumentsHistoryComponent,
    InstrumentIndividuaEditComponent,
    SetsListComponent,
    SetsAddComponent,
    SetEditComponent,
    NumberOnlyDirective,
    MaxValueDirective,
    ButtonScanDetectorDirective,
    InputFocusDirective,
    SetViewInstrumentComponent,
    ItemTypeRemoveComponent,
    SetAddViewInstrumentModalComponent,
    ControlPointComponent,
    SetdetailCssdComponent,
    CSSDHeaderComponent,
    GPSAddComponent,
    ItemScanComponent,
    SterilizationComponent,
    SterilizationReviewComponent,
    UserprofileComponent,
    DistributionItemDetailsComponent,
    OperatorScanComponent,
    MachineScanComponent,
    ReceiveLoanerFileUploaderComponent,
    BarcodeComponent,
    DamageRepairListComponent,
    EntryDamagedComponent,
    EditDamagedComponent,
    DiscardModalComponent,
    MissingListComponent,
    MissingEntryComponent,
    VehicleListComponent,
    MissingEditComponent,
    EditRepairModalComponent,
    OTPatientAssociationComponent,
    OTPatientScanComponent,
    OtoperatorscanComponent,
    OperatorReportsComponent,
    MachineReportsComponent,
    ReportListComponent,
    ProfileComponent,
    InventoryFileUploaderComponent,
    InventoryFileUploaderModalComponent,
    AdminoperatorreportComponent,
    OtoperatorreportComponent,
    InventoryFileUploaderModalComponent,
    MachineoperatorComponent,
    MachinestatusComponent,
    NextppmdateComponent,
    LotnumberComponent,
    SterilizationinfoComponent,
    NotificationComponent,
    PatientitemreportComponent,
    PatientitemreportdetailComponent,
    SetreportComponent,
    NotificationModalComponent,
    MissingreportComponent,
    SenttorepairreportComponent,
    DamagereportComponent,
    DescardedreportComponent,
    FrequentlyusedinstrumentreportComponent,
    NeverusedinstrumentreportComponent,
    SingleinstrumentreportComponent,
    InstrumentpurchasereportComponent,
    SerializediteminfoComponent,
    OTPatientAssociationModalComponent,
    PatientmrnnoreportComponent,
    MachineperformancereportComponent,
    AutoclavemachinereportComponent,
    FileExportComponent,
    NumericOnlyDirective,
    OTLocationComponent,
    AllLocationListComponent,
    AllLocationEntryModelComponent,
    TimePickComponent,
    FocusOnFirstInvalidControlDirective,
    SAMOperatorScanComponent,
    SAMLocationComponent,
    SAMHeaderComponent,
    StorageAreaReportsComponent,
    StorageTrolleysComponent,
    StorageTrolleyItemsComponent,
    ChangeItemLocationComponent,
    SterileStorageNavbarComponent,
    ORLocationComponent,
    ORDashboardComponent,
    ReceivedItemsComponent,
    ReportIncidentComponent,
    IncidentsComponent,
    IncidentListComponent,
    CountSheetComponent,
    IncidentEntryModelComponent,
    IncidentTypeEntryModelComponent,
    LocationMonitoringComponent,
    CSSDDashBoardComponent,
    CSSDDashboardDepartmentItemsComponent,
    CSSDLocationComponent,
    CSSDChangeLocationComponent,
    CSSDLocationTitleComponent,
    CartScanComponent,
    DispatchItemDetailsComponent,
    CartItemScanEntryModelComponent,
    DistributionItemScanEntryModelComponent,
    CartItemScanComponent,
    ReceiveCartScanComponent,
    ReceiveItemIncidentEntryModelComponent,
    ReceiveCartItemScanComponent,
    ReceiveItemDetailsComponent,
    PatientAssociationComponent,
    ORoperatorscanComponent,
    ORPatientScanComponent,
    PatientassoicationreportComponent,
    NearExpiryItemsReportComponent,
    ExpiredItemsReportComponent,
    CurrentStockReportComponent,
    TimeAnalysisReportComponent,
    BIMonitoringDetailsReportComponent,
    DecontaminationDetailsReportComponent,
    InstrumentUsageCountReportComponent,
    InstrumentUsageDetailReportComponent,
    CaseCartAddComponent,
    IncidentLocationComponent,
    CartListComponent,
    MinValueDirective,
    LCOperatorScanComponent,
    LCHeaderComponent,
    LCLocationComponent,
    LCLocationComponent,
    DistributionCartScanComponent,
    DistributionCartItemScanComponent,
    DistributionOperatorScanComponent,
    LCLocationComponent,
    VechileAddComponent,
    FastTrackitems,
    PackedItemsComponent,
    //Control & Packing
    ControlPackingNavbarComponent,
    DecontaminationPackingNavbarComponent,
    AssemblyPackingNavbarComponent,
    AssemblyItemScanComponent,
    AssemblyItemDetailsComponent,
    AssemblySetContentComponent,
    AssemblyAlterPackedSetComponent,
    UnloadDisinfectionMachineScanComponent,
    LabelCodeComponent,
    //Load Sterilizer
    LoadSterilizerMachineScanComponent,
    LoadSterilizerItemScanComponent,
    //Unoad Sterilizer
    UnloadSterilizerMachineScanComponent,
    UnloadSterilizerItemScanComponent,
    UnloadSterilizerIncidentEntryModelComponent,
    UnloadDisinfectionIncidentEntryModelComponent,
    BIMonitoringComponent,
    //Recall Lot
    RecallLotComponent,
    RecallReportComponent,
    TriggerRecallComponent,
    BIRecallsComponent,
    SupportLayoutComponent,
    CreateTicketComponent,
    TicketListComponent,
    EditTicketComponent,
    TicketLogComponent,
    // OT Dispatch
    ORDispatchCartScanComponent,
    ORDispatchCartItemScanComponent,
    ORDispatchItemDetailsComponent,
    ORDispatchCartItemScanEntryModelComponent,
    //OT Receive
    ORReceiveCartScanComponent,
    ORReceiveCartItemScanComponent,
    ORReceiveItemDetailsComponent,
    ORReceiveItemIncidentEntryModelComponent,
    // Decon Receive
    DeconReceiveCartScanComponent,
    DeconReceiveCartItemScanComponent,
    DeconReceiveItemDetailsComponent,
    DeconReceiveItemIncidentEntryModelComponent,
    LoadDisinfectionItemScanComponent,
    LoadDisinfectionMachineScanComponent,
    LoadDisinfectionComponent,
    UnloadDisinfectionComponent,
    UnloadDisinfectionItemScanComponent,
    ReceiveLonarItemsComponent,
    // Decon Cleaning
    CleaningItemScanComponent,
    CleaningItemDetailsComponent,
    TakePictureComponent,
    TakePictureButtonComponent,
    CSSDDashboardDepartmentItemsComponent,
    CentralInventoryComponent,
    ItemRequestsComponent,
    IncomingRequestsComponent,
    OutgoingRequestsComponent,
    SentItemsComponent,
    ReceivedCssdItemsComponent,
    CssdTransferredItemsComponent,
    AllRequestsComponent,
    EquipmentsLoggingDashboardComponent,
    EquipmentDetailComponent,
    SterilizationCycleResultComponent,
    CreateNewCaseComponent,
    CaseListingComponent,
    //case cart
    CaseCartPreparationComponent,
    CaseCartListsComponent,

	//OT Received Carts
	ORReceivedCartsListComponent,

	OTCompleteRecivedCartComponent,

    CommonConfirmationOnLeaveComponent,
    ValidateSetItemsComponent,
  //Outsourcing Sets
    OutSorucingSetsListComponent,
    OutSorucingSetsEntryComponent,
    //Import Instruments
   // ImportInstrumentsComponent
  HospitalconfigurationentryComponent,
  HospitalconfigurationviewComponent,
  CreateLocationDepartment,
  LocationDepartmentViewComponent,
  OTComponent,
  OPDComponent,
  UserRPCreateComponent,
  UserRPListingComponent
  ],
  imports: [
    NgxPrintModule,
    GoogleChartsModule,
    ChartsModule,
    CommonModule,
    TabsModule.forRoot(),
    
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    DataTableModule,
    FormsModule,
    TimepickerModule.forRoot(),
    BsDatepickerModule.forRoot(),
    TypeaheadModule.forRoot(),
    ModalModule.forRoot(),
    SelectDropDownModule,
    WebcamModule,
    SharedModule
  ],
  providers: [],
  entryComponents: [MachineMaintenanceEntryModalComponent, MachineMaintenanceEditModalComponent, AddStockInstrumentsComponent, DisposeInstrumentsComponent,
    InstrumentsHistoryComponent, InstrumentIndividuaEditComponent, SetAddViewInstrumentModalComponent, EditRepairModalComponent, LabelCodeComponent,
    DiscardModalComponent, InventoryFileUploaderModalComponent, NotificationModalComponent, OTPatientAssociationModalComponent, AllLocationEntryModelComponent, TimePickComponent,
    IncidentTypeEntryModelComponent, ORDispatchCartItemScanEntryModelComponent, DeconReceiveItemIncidentEntryModelComponent, ORReceiveItemIncidentEntryModelComponent,
    CartItemScanEntryModelComponent, GPSAddComponent, DistributionItemScanEntryModelComponent, ReceiveItemIncidentEntryModelComponent, CountSheetComponent,
    UnloadSterilizerIncidentEntryModelComponent, UnloadDisinfectionIncidentEntryModelComponent, TakePictureComponent, TakePictureButtonComponent, SetdetailCssdComponent,
    SterilizationCycleResultComponent, CommonConfirmationOnLeaveComponent, ValidateSetItemsComponent ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],

})
export class PrivateModule { }
