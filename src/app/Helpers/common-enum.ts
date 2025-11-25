import { PassThrough } from "stream";

export enum LocationTypeEnum {
  All = 0,
  DecontaminationArea=1,
  DirtyHoldingArea=2,
  OTRoom=3,
  OTClinicStorageArea=4,
  SterileStorageArea=5,
  SterilizationArea = 6,
  Sink = 7,
  HLD = 8,
  PassThrough = 9,
}

export enum KeyTypes {
  Enter = 13,
  Escape = 27,
}

export enum ActionButtons {
  Save ="OnSaveButtonClick",
  Submit = "OnSubmitButtonClick",
  CountSheet = "OnCountSheetButtonClick",
  Done = "OnDoneButtonClick",
  Label = "OnLabelButtonClick",
  Cancel = "OnCancelButtonClick",
  Yes = "OnYesButtonClick",
  No = "OnNoButtonClick",
  Proceed = "OnProceedButtonClick",
  AlertOk = "OnAlertOkButtonClick"

}
