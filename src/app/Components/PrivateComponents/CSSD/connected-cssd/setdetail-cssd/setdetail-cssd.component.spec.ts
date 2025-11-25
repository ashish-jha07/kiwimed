import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SetdetailCssdComponent } from './setdetail-cssd.component';

describe('SetdetailCssdComponent', () => {
  let component: SetdetailCssdComponent;
  let fixture: ComponentFixture<SetdetailCssdComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SetdetailCssdComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SetdetailCssdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
