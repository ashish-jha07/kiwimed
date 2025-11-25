import { NgModule } from "@angular/core";
import { PermisionDirective, PermissionIfDirective } from "./Directives/app-permission";
import { CommonModule } from "@angular/common";

@NgModule({
    declarations: [    
      PermisionDirective,PermissionIfDirective
    ],
    exports:[
        PermisionDirective,PermissionIfDirective
    ],
    imports: [
     
      CommonModule
    ],
    providers: [   ]
  
    
  })
  export class SharedModule { }