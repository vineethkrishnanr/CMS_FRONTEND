import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuditLog } from '../models/admin.model';
import { AuditLogs } from './audit-logs';

const makeLog = (id: number): AuditLog => ({
  id,
  user: 1,
  username: 'admin1',
  role: 'ADMINISTRATOR',
  action: `Action number ${id}`,
  log_time: '2026-12-15T09:10:00Z',
});

describe('AuditLogs', () => {
  let fixture: ComponentFixture<AuditLogs>;
  let http: HttpTestingController;

  const waitForDebounce = () => new Promise((resolve) => setTimeout(resolve, 350));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditLogs],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AuditLogs);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows the logs and only the first 50 rows of a long list', async () => {
    await waitForDebounce();
    const logs = Array.from({ length: 120 }, (_, i) => makeLog(i + 1));
    http.expectOne((req) => req.url.endsWith('/admin/audit-logs/')).flush(logs);
    await fixture.whenStable();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(50);
    expect(fixture.nativeElement.textContent).toContain('Show more (50 of 120)');
  });

  it('shows a message when nothing matches', async () => {
    await waitForDebounce();
    http.expectOne((req) => req.url.endsWith('/admin/audit-logs/')).flush([]);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('No activity matches');
  });
});