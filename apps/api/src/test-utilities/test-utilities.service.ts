import { Injectable } from '@nestjs/common';

/**
 * M0 stub: nothing to truncate yet. As real models land (M1 onward), this
 * service truncates them between specs and seeds a baseline fixture clinic.
 */
@Injectable()
export class TestUtilitiesService {
  async resetAndSeed(): Promise<void> {
    // Intentionally empty in M0.
  }
}
