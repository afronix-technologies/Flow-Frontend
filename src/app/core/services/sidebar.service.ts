import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SidebarConfig } from '@core/models/sidebar.models';

@Injectable({
  providedIn: 'root',
})
export class SidebarService {
  private readonly http = inject(HttpClient);

  getNavigation(): Observable<SidebarConfig> {
    return this.http.get<SidebarConfig>(`${environment.apiUrl}/navigation/sidebar`);
  }
}
