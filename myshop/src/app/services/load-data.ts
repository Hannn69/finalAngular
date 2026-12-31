import { Type, inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ErrorService } from './error.service';

interface DataService {
  load(): Promise<void>;
}

// Get the data from the API before the page opens
export function loadData(...services: Type<DataService>[]): ResolveFn<void> {
  return async () => {
    const errors = inject(ErrorService);
    const requests = services.map(service => inject(service).load());
    try {
      await Promise.all(requests);
    } catch (error) {
      errors.show(error);
    }
  };
}
