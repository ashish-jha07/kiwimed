export class UserRPListingModel {
  "id": number
  "name": string
  "roleId": string
  "totalUsers": number
}


export class CreateUserRolePermissionModel {
  id: number
  name: string
  description: string
  createdBy: number
  isDeleted: boolean
  roleAssignPermissions: [
    {
      mappingId: number
      roleId: number
      menuId: number
      menuName: string
      isCreate: boolean
      isEdit: boolean
      isView: boolean
      isDiscard: boolean
      isExport: boolean
      isImport: boolean
    }
  ]
  moduleAccess: {
    isCSSD: any
    isOT: any
    isOPD: any
    isDecontamination: any
    isPackingAssembly: any
  }
}
