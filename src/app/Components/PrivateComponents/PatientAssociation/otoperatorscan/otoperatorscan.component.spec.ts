import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OtoperatorscanComponent } from './otoperatorscan.component';

describe('OtoperatorscanComponent', () => {
  let component: OtoperatorscanComponent;
  let fixture: ComponentFixture<OtoperatorscanComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OtoperatorscanComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OtoperatorscanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
