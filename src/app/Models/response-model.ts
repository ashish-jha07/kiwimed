export class ResponseModel {

    data :  any;
    message : string;
    status: Status
}

export enum Status{
    Error,
    Success,
    Warning
   }


   export class FileResponse{
       File : Blob
       FileType : string
       FileName : string
   }