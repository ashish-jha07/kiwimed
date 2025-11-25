import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MachineMaintenanceEditModalComponent } from './machine-maintenance-edit-modal.component';

describe('MachineMaintenanceEditModalComponent', () => {
  let component: MachineMaintenanceEditModalComponent;
  let fixture: ComponentFixture<MachineMaintenanceEditModalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MachineMaintenanceEditModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MachineMaintenanceEditModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
