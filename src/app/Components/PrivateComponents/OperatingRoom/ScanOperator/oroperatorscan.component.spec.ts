import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ORoperatorscanComponent } from './oroperatorscan.component';

describe('ORoperatorscanComponent', () => {
  let component: ORoperatorscanComponent;
  let fixture: ComponentFixture<ORoperatorscanComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ORoperatorscanComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ORoperatorscanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
