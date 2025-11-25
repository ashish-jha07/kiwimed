import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CssdTransferredItemsComponent } from './cssd-transferred-items.component';

describe('CssdTransferredItemsComponent', () => {
  let component: CssdTransferredItemsComponent;
  let fixture: ComponentFixture<CssdTransferredItemsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CssdTransferredItemsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CssdTransferredItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
