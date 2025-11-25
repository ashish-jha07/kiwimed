import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonConfirmationOnLeaveComponent } from './common-confirmation-on-leave.component';

describe('CommonConfirmationOnLeaveComponent', () => {
  let component: CommonConfirmationOnLeaveComponent;
  let fixture: ComponentFixture<CommonConfirmationOnLeaveComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CommonConfirmationOnLeaveComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CommonConfirmationOnLeaveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
