import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'site' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('site');
  });

  it('should render title and latest articles', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    httpMock.expectOne('/assets/latest.json').flush([
      { source: 'Example', title: 'First Article', url: 'https://example.com/1' },
      { source: 'Example', title: 'Second Article', url: 'https://example.com/2' }
    ]);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const app = fixture.componentInstance;
    expect(compiled.querySelector('h1')?.textContent).toContain(app.TITLE);

    const titles = Array.from(compiled.querySelectorAll('.article-item h4')).map(e => e.textContent);
    expect(titles).toEqual(['First Article', 'Second Article']);
    expect(compiled.querySelector('#article-footer')).not.toBeNull();
  });

  it('should fall back to mock items when latest.json fails to load', () => {
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    httpMock.expectOne('/assets/latest.json').flush(null, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const titles = Array.from(compiled.querySelectorAll('.article-item h4')).map(e => e.textContent);
    expect(titles).toEqual(['MOCK TITLE']);
    expect(logSpy).toHaveBeenCalled();
    logSpy.mockRestore();
  });
});
